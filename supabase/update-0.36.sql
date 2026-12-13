-- 0.36: توزيع الحدائق والحيوانات بين أصدقاء المجموعة على أزواج، مع موافقة الشريك على الاختيار المشترك.
-- (ويصلح تغيير نوع الحيوان في وضع الحبيبين الذي ضاع في 0.28)

alter table public.friend_groups add column pairing text not null default 'open' check (pairing in ('open','done'));

create table public.friend_pair_votes (
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  wish uuid references public.profiles(id) on delete cascade,   -- الشريك المفضّل، أو null = لا تفضيل
  primary key (group_id, user_id)
);
create table public.friend_units (
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  unit int not null check (unit in (1, 2)),
  reset_vote boolean not null default false,
  primary key (group_id, user_id)
);
create table public.friend_picks (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  kind text not null check (kind in ('plant','pet')),
  unit int not null,
  slot int,
  proposer uuid not null references public.profiles(id) on delete cascade,
  choice text not null,
  name text,
  live boolean not null default true,
  created_at timestamptz not null default now()
);
create index friend_picks_g on public.friend_picks (group_id, live);
alter table public.friend_pair_votes enable row level security;
alter table public.friend_units enable row level security;
alter table public.friend_picks enable row level security;

-- أي تغيير بالأعضاء يعيد فتح التوزيع
create function public.friend_pairing_reset() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.friend_groups set pairing = 'open' where id = new.group_id and pairing <> 'open';
  delete from public.friend_units where group_id = new.group_id;
  delete from public.friend_pair_votes where group_id = new.group_id;
  update public.friend_picks set live = false where group_id = new.group_id and live;
  return new;
end $$;
create trigger friend_members_pairing after insert or update of left_at on public.friend_members
  for each row execute function public.friend_pairing_reset();

create function public.friend_active_count(p_group uuid) returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.friend_members where group_id = p_group and left_at is null;
$$;

-- رقم وحدة المستخدم (للحيوان): عضوان = وحدة واحدة مشتركة، وإلا حسب التوزيع
create function public.friend_pet_unit(p_group uuid, p_user uuid) returns int
language plpgsql stable security definer set search_path = '' as $$
declare n int := public.friend_active_count(p_group); u int;
begin
  if n < 2 then raise exception 'GROUP_SMALL'; end if;
  if n = 2 then return 1; end if;
  select unit into u from public.friend_units where group_id = p_group and user_id = p_user;
  if u is null then raise exception 'PAIRING'; end if;
  return u;
end $$;

-- أصحاب الحوض: عضوان = كل واحد له حوض، غير ذلك حسب الوحدة
create function public.friend_slot_owners(p_group uuid, p_slot int) returns uuid[]
language plpgsql stable security definer set search_path = '' as $$
declare n int := public.friend_active_count(p_group); r uuid[];
begin
  if n < 2 then raise exception 'GROUP_SMALL'; end if;
  if n = 2 then
    select array_agg(user_id) into r from (select user_id, row_number() over (order by seat) rn
      from public.friend_members where group_id = p_group and left_at is null) x where rn = p_slot;
    return coalesce(r, '{}');
  end if;
  if (select pairing from public.friend_groups where id = p_group) <> 'done' then raise exception 'PAIRING'; end if;
  select coalesce(array_agg(user_id), '{}') into r from public.friend_units where group_id = p_group and unit = p_slot;
  return r;
end $$;

create or replace function public.my_garden_id() returns uuid
language plpgsql security definer set search_path = '' as $$
declare g uuid;
begin
  if public.my_couple_id() is not null then return public.my_couple_id(); end if;
  g := public.my_group_id();
  if g is not null and public.friend_active_count(g) >= 3 and (select pairing from public.friend_groups where id = g) <> 'done' then
    raise exception 'PAIRING'; end if;
  return public.ensure_key('garden', 0);
end $$;

create or replace function public.my_pet_id() returns uuid
language plpgsql security definer set search_path = '' as $$
declare g uuid;
begin
  if public.my_couple_id() is not null then return public.my_couple_id(); end if;
  g := public.my_group_id();
  if g is null then return null; end if;
  return public.ensure_key('pet', public.friend_pet_unit(g, auth.uid()));
end $$;

-- الزراعة والتجهيز لأصحاب الحوض فقط؛ السقي والتسميد والقطاف لكل المجموعة
create or replace function public.bed_ok(p_slot int) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then return true; end if;
  return auth.uid() = any (public.friend_slot_owners(g, p_slot));
end $$;

create or replace function public.garden_get() returns json
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_garden_id(); g uuid := public.my_group_id();
begin
  if cid is null then return null; end if;
  return json_build_object(
    'now', now(),
    'points', coalesce((select points from public.couple_points where couple_id = cid), 0),
    'vip_price', public.vip_price(),
    'plots', (select json_agg(json_build_object('slot', n, 'state', coalesce(p.state, 'wild'), 'flower', p.flower,
        'grown', case when p.state = 'planted' then public.plot_grown(p) else 0 end,
        'need', public.flower_days(p.flower) * public.day_secs(),
        'water_until', p.water_until, 'food_until', p.food_until,
        'owners', case when g is null then null else to_json(public.friend_slot_owners(g, n)) end) order by n)
      from generate_series(1, 2) n
      left join public.garden_plots p on p.slot = n and p.couple_id = cid),
    'harvested', (select coalesce(json_object_agg(flower, total), '{}'::json) from
      (select flower, count(*) as total from public.garden_harvests where couple_id = cid group by flower) x));
end $$;

-- الزراعة: التنظيف والحراثة لصاحب الحوض، والزرع باتفاق الشريكين إن كان الحوض مشتركاً
create or replace function public.garden_act(p_slot int, p_action text, p_flower text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_garden_id(); p public.garden_plots; g double precision; seen int;
        grp uuid := public.my_group_id(); owners uuid[];
begin
  if cid is null then raise exception 'AUTH'; end if;
  if p_slot not between 1 and 2 then raise exception 'GARDEN_STATE'; end if;
  if grp is not null and p_action in ('clean', 'till', 'plant') and not public.bed_ok(p_slot) then raise exception 'BED'; end if;
  insert into public.garden_plots (couple_id, slot) values (cid, p_slot) on conflict do nothing;
  select * into p from public.garden_plots where couple_id = cid and slot = p_slot for update;
  if p.state = 'planted' then p.grown := public.plot_grown(p); p.checked_at := now(); end if;

  if p_action = 'plant' and grp is not null then
    owners := public.friend_slot_owners(grp, p_slot);
    if cardinality(owners) > 1 then
      if p.state <> 'tilled' or public.flower_days(p_flower) is null then raise exception 'GARDEN_STATE'; end if;
      update public.friend_picks set live = false where group_id = grp and kind = 'plant' and slot = p_slot and live;
      insert into public.friend_picks (group_id, kind, unit, slot, proposer, choice) values (grp, 'plant', p_slot, p_slot, auth.uid(), p_flower);
      return;
    end if;
  end if;

  if p_action = 'clean' and p.state = 'wild' then p.state := 'clean';
  elsif p_action = 'till' and p.state = 'clean' then p.state := 'tilled';
  elsif p_action = 'plant' and p.state = 'tilled' and public.flower_days(p_flower) is not null then
    p.state := 'planted'; p.flower := p_flower; p.grown := 0; p.checked_at := now();
    p.water_until := null; p.food_until := null;
  elsif p_action = 'water' and p.state = 'planted' and p.grown < public.flower_days(p.flower) * public.day_secs() then
    if p.water_until > now() + interval '12 hours' then raise exception 'GARDEN_WET'; end if;
    p.water_until := now() + interval '2 days';
  elsif p_action = 'feed' and p.state = 'planted' and p.grown < public.flower_days(p.flower) * public.day_secs() then
    if p.food_until > now() + interval '1 day' then raise exception 'GARDEN_FED'; end if;
    p.food_until := now() + interval '7 days';
  elsif p_action = 'harvest' and p.state = 'planted' and p.grown >= public.flower_days(p.flower) * public.day_secs() then
    select count(*) into seen from public.garden_harvests where couple_id = cid and flower = p.flower;
    insert into public.garden_harvests (couple_id, harvested_by, flower) values (cid, auth.uid(), p.flower);
    if seen > 0 then
      insert into public.couple_points (couple_id, points) values (cid, public.flower_points(p.flower))
        on conflict (couple_id) do update set points = public.couple_points.points + excluded.points;
    end if;
    p.state := 'wild'; p.flower := null; p.grown := 0; p.water_until := null; p.food_until := null; p.checked_at := null;
  else raise exception 'GARDEN_STATE';
  end if;

  update public.garden_plots set state = p.state, flower = p.flower, grown = p.grown, water_until = p.water_until,
    food_until = p.food_until, checked_at = p.checked_at where couple_id = cid and slot = p_slot;
end $$;

-- الحيوان: الاختيار الأول لوحدة مشتركة يحتاج موافقة الشريك، وتغيير النوع بحد زمني (كما في 0.19)
create or replace function public.pet_choose(p_kind text, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_pet_id(); p public.pets; grp uuid := public.my_group_id(); u int; shared boolean := false;
begin
  if cid is null then raise exception 'AUTH'; end if;
  if p_kind not in ('cat','dog','bear','rabbit','fish','bird') or char_length(btrim(p_name)) not between 1 and 20 then
    raise exception 'BAD_TEXT'; end if;
  if grp is not null then
    u := public.friend_pet_unit(grp, auth.uid());
    shared := public.friend_active_count(grp) = 2
      or (select count(*) from public.friend_units where group_id = grp and unit = u) > 1;
  end if;
  if shared and not exists (select 1 from public.pets where couple_id = cid) then
    update public.friend_picks set live = false where group_id = grp and kind = 'pet' and unit = u and live;
    insert into public.friend_picks (group_id, kind, unit, proposer, choice, name) values (grp, 'pet', u, auth.uid(), p_kind, btrim(p_name));
    return;
  end if;
  insert into public.pets (couple_id, kind, name) values (cid, p_kind, btrim(p_name)) on conflict do nothing;
  if found then return; end if;
  select * into p from public.pets where couple_id = cid for update;
  if p.kind = p_kind then
    update public.pets set name = btrim(p_name) where couple_id = cid;
  elsif now() < p.kind_changed_at + make_interval(secs => public.pet_change_secs()) then
    raise exception 'PET_LOCKED';
  else
    update public.pets set kind = p_kind, name = btrim(p_name), kind_changed_at = now() where couple_id = cid;
  end if;
end $$;

-- ===== اقتراحات الاختيار المشترك =====
create function public.friend_picks_now() returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then return '[]'::json; end if;
  return coalesce((select json_agg(x order by x.id) from (
    select k.id, k.kind, k.slot, k.choice, k.name, k.proposer, (k.proposer = auth.uid()) as mine
      from public.friend_picks k
     where k.group_id = g and k.live and k.created_at > now() - interval '2 days'
       and ((k.kind = 'plant' and auth.uid() = any (public.friend_slot_owners(g, k.slot)))
         or (k.kind = 'pet' and k.unit = public.friend_pet_unit(g, auth.uid())))) x), '[]'::json);
exception when others then return '[]'::json;
end $$;

create function public.friend_pick_answer(p_id bigint, p_ok boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); k public.friend_picks; cid uuid;
begin
  if g is null then raise exception 'AUTH'; end if;
  select * into k from public.friend_picks where id = p_id and group_id = g and live for update;
  if not found then raise exception 'AUTH'; end if;
  if k.kind = 'plant' and not (auth.uid() = any (public.friend_slot_owners(g, k.slot))) then raise exception 'AUTH'; end if;
  if k.kind = 'pet' and k.unit <> public.friend_pet_unit(g, auth.uid()) then raise exception 'AUTH'; end if;
  update public.friend_picks set live = false where id = p_id;
  if not p_ok then return; end if;
  if k.proposer = auth.uid() then raise exception 'AUTH'; end if;   -- لا يوافق المقترح على اقتراح نفسه
  if k.kind = 'plant' then
    cid := public.ensure_key('garden', 0);
    update public.garden_plots set state = 'planted', flower = k.choice, grown = 0, checked_at = now(), water_until = null, food_until = null
     where couple_id = cid and slot = k.slot and state = 'tilled';
    if not found then raise exception 'GARDEN_STATE'; end if;
  else
    cid := public.my_pet_id();
    insert into public.pets (couple_id, kind, name) values (cid, k.choice, k.name) on conflict do nothing;
    if not found then raise exception 'PET_EXISTS'; end if;
  end if;
end $$;

-- ===== توزيع الأزواج =====
create function public.friend_pairing_info() returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); n int;
begin
  if g is null then raise exception 'AUTH'; end if;
  n := public.friend_active_count(g);
  return json_build_object(
    'n', n,
    'state', (select pairing from public.friend_groups where id = g),
    'my_wish', (select wish from public.friend_pair_votes where group_id = g and user_id = auth.uid()),
    'voted', coalesce((select json_agg(user_id) from public.friend_pair_votes where group_id = g), '[]'::json),
    'units', coalesce((select json_agg(json_build_object('user', user_id, 'unit', unit, 'reset', reset_vote)) from public.friend_units where group_id = g), '[]'::json));
end $$;

create function public.friend_pair_resolve_(p_group uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare m uuid[]; n int; a uuid; b uuid; rem uuid[]; pairs uuid[][] := '{}'; solo uuid; u int := 1; i int; pick uuid[];
begin
  select array_agg(user_id order by random()) into m from public.friend_members where group_id = p_group and left_at is null;
  n := cardinality(m);
  if n < 3 then return; end if;
  rem := m;
  -- أزواج متبادلة أولاً
  foreach a in array m loop
    continue when not (a = any (rem));
    select wish into b from public.friend_pair_votes where group_id = p_group and user_id = a;
    if b is not null and b = any (rem) and b <> a and
       (select wish from public.friend_pair_votes where group_id = p_group and user_id = b) = a then
      pairs := pairs || array[array[a, b]];
      rem := array_remove(array_remove(rem, a), b);
    end if;
  end loop;
  delete from public.friend_units where group_id = p_group;
  -- تعيين الأزواج المتبادلة
  if pairs is not null then
    for i in 1 .. coalesce(array_length(pairs, 1), 0) loop
      insert into public.friend_units (group_id, user_id, unit) values (p_group, pairs[i][1], u), (p_group, pairs[i][2], u);
      u := u + 1;
    end loop;
  end if;
  -- الباقون بقرعة (rem مرتّبة عشوائياً أصلاً)
  if n = 3 and cardinality(rem) = 3 then
    insert into public.friend_units (group_id, user_id, unit) values (p_group, rem[1], 1), (p_group, rem[2], 1), (p_group, rem[3], 2);
  elsif n = 3 then
    insert into public.friend_units (group_id, user_id, unit) values (p_group, rem[1], 2);
  elsif cardinality(rem) = 4 then
    insert into public.friend_units (group_id, user_id, unit) values (p_group, rem[1], 1), (p_group, rem[2], 1), (p_group, rem[3], 2), (p_group, rem[4], 2);
  elsif cardinality(rem) = 2 then
    insert into public.friend_units (group_id, user_id, unit) values (p_group, rem[1], u), (p_group, rem[2], u);
  end if;
  update public.friend_groups set pairing = 'done' where id = p_group;
  delete from public.friend_pair_votes where group_id = p_group;
end $$;

create function public.friend_pair_wish(p_partner uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); n int;
begin
  if g is null then raise exception 'AUTH'; end if;
  n := public.friend_active_count(g);
  if n < 3 or (select pairing from public.friend_groups where id = g) <> 'open' then raise exception 'PAIRING_DONE'; end if;
  if p_partner is not null and (p_partner = auth.uid() or not exists
      (select 1 from public.friend_members where group_id = g and user_id = p_partner and left_at is null)) then
    raise exception 'AUTH'; end if;
  insert into public.friend_pair_votes (group_id, user_id, wish) values (g, auth.uid(), p_partner)
    on conflict (group_id, user_id) do update set wish = excluded.wish;
  if (select count(*) from public.friend_pair_votes where group_id = g) >= n then
    perform public.friend_pair_resolve_(g);
  end if;
end $$;

-- القرعة الآن لمن لم يصوّت بعد (بعد أن أصوّت أنا)
create function public.friend_pair_now() returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  if public.friend_active_count(g) < 3 or (select pairing from public.friend_groups where id = g) <> 'open' then raise exception 'PAIRING_DONE'; end if;
  if not exists (select 1 from public.friend_pair_votes where group_id = g and user_id = auth.uid()) then raise exception 'PAIRING_VOTE'; end if;
  perform public.friend_pair_resolve_(g);
end $$;

-- إعادة التوزيع: يلزم موافقة كل الأعضاء
create function public.friend_pair_redo() returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  update public.friend_units set reset_vote = true where group_id = g and user_id = auth.uid();
  if not exists (select 1 from public.friend_units where group_id = g and not reset_vote) then
    delete from public.friend_units where group_id = g;
    update public.friend_groups set pairing = 'open' where id = g;
    update public.friend_picks set live = false where group_id = g and live;
  end if;
end $$;

revoke all on public.friend_pair_votes, public.friend_units, public.friend_picks from anon, authenticated;
revoke execute on function public.friend_pairing_reset(), public.friend_active_count(uuid), public.friend_pet_unit(uuid, uuid),
  public.friend_slot_owners(uuid, int), public.friend_pair_resolve_(uuid) from public, anon, authenticated;
revoke execute on function public.friend_picks_now(), public.friend_pick_answer(bigint, boolean), public.friend_pairing_info(),
  public.friend_pair_wish(uuid), public.friend_pair_now(), public.friend_pair_redo() from public, anon;
grant execute on function public.friend_picks_now(), public.friend_pick_answer(bigint, boolean), public.friend_pairing_info(),
  public.friend_pair_wish(uuid), public.friend_pair_now(), public.friend_pair_redo() to authenticated;
