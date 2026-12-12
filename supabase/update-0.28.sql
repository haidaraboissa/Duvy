-- 0.28: الحديقة والحيوان والذكريات و«مزعوج منك» للأصدقاء، وخروج عضو مع حذف بعد 30 يوماً
begin;

-- مقاعد الأعضاء: 1-2 زوج أول، 3-4 زوج ثانٍ
alter table public.friend_members add column seat int check (seat between 1 and 4);
create unique index friend_seat on public.friend_members (group_id, seat) where left_at is null;

create function public.free_seat(p_group uuid) returns int
language sql stable security definer set search_path = '' as $$
  select min(s) from generate_series(1, 4) s where s not in
    (select seat from public.friend_members where group_id = p_group and left_at is null and seat is not null);
$$;

create or replace function public.create_group(p_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare g uuid;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and mode = 'friends') then raise exception 'MODE'; end if;
  if public.my_group_id() is not null then raise exception 'IN_GROUP'; end if;
  insert into public.friend_groups (name, created_by) values (trim(p_name), auth.uid()) returning id into g;
  insert into public.friend_members (group_id, user_id, seat) values (g, auth.uid(), 1);
  return public.new_friend_code(g);
end $$;

create or replace function public.join_group(p_code text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare g uuid; s int;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and mode = 'friends') then raise exception 'MODE'; end if;
  if public.my_group_id() is not null then raise exception 'IN_GROUP'; end if;
  select group_id into g from public.friend_codes where code = p_code and expires_at > now();
  if g is null then return false; end if;
  s := public.free_seat(g);
  if s is null then raise exception 'GROUP_FULL'; end if;
  insert into public.friend_members (group_id, user_id, seat) values (g, auth.uid(), s)
    on conflict (group_id, user_id) do update set left_at = null, joined_at = now(), seat = s;
  return true;
end $$;

create function public.friend_pair(p_group uuid, p_user uuid) returns int
language sql stable security definer set search_path = '' as $$
  select case when (select count(*) from public.friend_members where group_id = p_group and left_at is null) <= 3 then 1
    else (seat + 1) / 2 end
  from public.friend_members where group_id = p_group and user_id = p_user and left_at is null;
$$;

-- مفاتيح الحديقة والحيوان للمجموعة: صف شكلي في couples غير فعّال حتى نعيد استعمال جداول الحديقة والحيوان
create table public.friend_keys (
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  kind text not null check (kind in ('garden','pet')),
  pair int not null default 0,
  couple_id uuid not null references public.couples(id) on delete cascade,
  primary key (group_id, kind, pair)
);
alter table public.friend_keys enable row level security;

create function public.ensure_key(p_kind text, p_pair int) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); k uuid; m uuid[];
begin
  if g is null then return null; end if;
  select couple_id into k from public.friend_keys where group_id = g and kind = p_kind and pair = p_pair;
  if k is not null then return k; end if;
  select array_agg(user_id order by seat) into m from public.friend_members where group_id = g and left_at is null;
  if cardinality(m) < 2 then raise exception 'GROUP_SMALL'; end if;
  insert into public.couples (a, b, active) values (m[1], m[2], false) returning id into k;
  insert into public.friend_keys (group_id, kind, pair, couple_id) values (g, p_kind, p_pair, k);
  return k;
end $$;

create function public.my_garden_id() returns uuid
language sql security definer set search_path = '' as $$
  select coalesce(public.my_couple_id(), public.ensure_key('garden', 0));
$$;
create function public.my_pet_id() returns uuid
language sql security definer set search_path = '' as $$
  select coalesce(public.my_couple_id(), public.ensure_key('pet', public.friend_pair(public.my_group_id(), auth.uid())));
$$;
create function public.bed_ok(p_slot int) returns boolean
language sql stable security definer set search_path = '' as $$
  select case when public.my_group_id() is null then true
    else (select count(*) from public.friend_members where group_id = public.my_group_id() and left_at is null) <= 3
      or public.friend_pair(public.my_group_id(), auth.uid()) = p_slot end;
$$;

create or replace function public.garden_get() returns json
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_garden_id();
begin
  if cid is null then return null; end if;
  return json_build_object(
    'now', now(),
    'points', coalesce((select points from public.couple_points where couple_id = cid), 0),
    'vip_price', public.vip_price(),
    'plots', (select json_agg(json_build_object('slot', n, 'state', coalesce(p.state, 'wild'), 'flower', p.flower,
        'grown', case when p.state = 'planted' then public.plot_grown(p) else 0 end,
        'need', public.flower_days(p.flower) * public.day_secs(),
        'water_until', p.water_until, 'food_until', p.food_until) order by n)
      from generate_series(1, 2) n
      left join public.garden_plots p on p.slot = n and p.couple_id = cid),
    'harvested', (select coalesce(json_object_agg(flower, total), '{}'::json) from
      (select flower, count(*) as total from public.garden_harvests where couple_id = cid group by flower) x));
end $$;

create or replace function public.garden_act(p_slot int, p_action text, p_flower text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_garden_id(); p public.garden_plots; g double precision; seen int;
begin
  if cid is null then raise exception 'AUTH'; end if;
  if not public.bed_ok(p_slot) then raise exception 'BED'; end if;
  if p_slot not between 1 and 2 then raise exception 'GARDEN_STATE'; end if;
  insert into public.garden_plots (couple_id, slot) values (cid, p_slot) on conflict do nothing;
  select * into p from public.garden_plots where couple_id = cid and slot = p_slot for update;
  if p.state = 'planted' then p.grown := public.plot_grown(p); p.checked_at := now(); end if;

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

create or replace function public.pet_get() returns json
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_pet_id();
begin
  return (select (row_to_json(public.pet_now(p))::jsonb
          || jsonb_build_object('change_at', p.kind_changed_at + make_interval(secs => public.pet_change_secs())))::json
  from public.pets p where p.couple_id = cid);
end $$;

create or replace function public.pet_choose(p_kind text, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_pet_id();
begin
  if cid is null then raise exception 'AUTH'; end if;
  insert into public.pets (couple_id, kind, name) values (cid, p_kind, btrim(p_name)) on conflict do nothing;
  if not found then raise exception 'PET_EXISTS'; end if;
end $$;

create or replace function public.pet_care(p_action text) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.pets; gain double precision := 0;
begin
  select * into p from public.pets where couple_id = public.my_pet_id() for update;
  if not found then raise exception 'AUTH'; end if;
  p := public.pet_now(p);
  if p_action = 'wake' then
    p.sleep_until := null;
  elsif p.sleep_until is not null then raise exception 'PET_ASLEEP';
  elsif p_action = 'sleep' then
    if p.energy >= 80 then raise exception 'PET_FULL'; end if;
    p.sleep_until := now() + interval '4 hours';
  -- لا نقاط ولا عناية بلا حاجة، حتى لا تُجمع النقاط بالكبس المتكرر
  elsif p_action = 'feed' then
    if p.food >= 85 then raise exception 'PET_FULL'; end if;
    gain := least(40, 100 - p.food); p.food := p.food + gain;
  elsif p_action = 'water' then
    if p.water >= 85 then raise exception 'PET_FULL'; end if;
    gain := least(50, 100 - p.water); p.water := p.water + gain;
  elsif p_action = 'play' then
    if p.fun >= 85 then raise exception 'PET_FULL'; end if;
    if p.energy < 10 then raise exception 'PET_TIRED'; end if;
    gain := least(30, 100 - p.fun); p.fun := p.fun + gain; p.energy := greatest(0, p.energy - 10);
  elsif p_action = 'bath' then
    if p.clean >= 85 then raise exception 'PET_FULL'; end if;
    gain := 100 - p.clean; p.clean := 100;
  else raise exception 'PET_ACTION';
  end if;
  update public.pets set food = p.food, water = p.water, fun = p.fun, clean = p.clean, energy = p.energy,
    sleep_until = p.sleep_until, checked_at = p.checked_at, xp = xp + round(gain / 5)::int,
    last_by = auth.uid(), last_action = p_action where couple_id = p.couple_id;
end $$;

create or replace function public.pet_wear(p_wear text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.pets set wear = p_wear where couple_id = public.my_pet_id()
    and xp >= case p_wear when '' then 0 when 'bow' then 50 when 'hat' then 150 when 'glasses' then 300 when 'crown' then 600 end;
  if not found then raise exception 'PET_LOCKED'; end if;
end $$;

-- ذكريات المجموعة
create table public.friend_memories (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  saved_by uuid not null references public.profiles(id) on delete cascade,
  author uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
alter table public.friend_memories enable row level security;

create function public.save_friend_memory(p_msg bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); m public.friend_msgs;
begin
  select * into m from public.friend_msgs where id = p_msg and group_id = g and recipient is null and not deleted;
  if m.id is null then raise exception 'AUTH'; end if;
  insert into public.friend_memories (group_id, saved_by, author, body) values (g, auth.uid(), m.sender, m.body);
end $$;

create function public.remove_friend_memory(p_id bigint) returns void
language sql security definer set search_path = '' as $$
  delete from public.friend_memories where id = p_id and saved_by = auth.uid() and group_id = public.my_group_id();
$$;

create function public.friend_memories_list() returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x order by x.at desc) from (
    select 'saved' as type, m.id, m.body, m.author as who, m.saved_by, m.created_at as at,
        exists (select 1 from public.friend_members f where f.group_id = g and f.user_id = m.author and f.left_at is not null) as faded
      from public.friend_memories m where m.group_id = g
    union all
    select 'harvest', h.id, h.flower, h.harvested_by, null::uuid, h.created_at,
        exists (select 1 from public.friend_members f where f.group_id = g and f.user_id = h.harvested_by and f.left_at is not null)
      from public.garden_harvests h join public.friend_keys k on k.couple_id = h.couple_id and k.group_id = g and k.kind = 'garden'
    order by at desc limit 200) x), '[]'::json);
end $$;

-- مزعوج منك
create table public.friend_upsets (
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  target uuid not null references public.profiles(id) on delete cascade,
  since timestamptz not null default now(),
  primary key (group_id, user_id),
  check (user_id <> target)
);
alter table public.friend_upsets enable row level security;

create function public.set_friend_upset(p_target uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  if p_target is null then
    delete from public.friend_upsets where group_id = g and user_id = auth.uid();
  else
    if p_target = auth.uid() or not exists (select 1 from public.friend_members where group_id = g and user_id = p_target and left_at is null) then
      raise exception 'AUTH'; end if;
    insert into public.friend_upsets (group_id, user_id, target) values (g, auth.uid(), p_target)
      on conflict (group_id, user_id) do update set target = excluded.target, since = now();
  end if;
end $$;

create function public.friend_upsets_list() returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(json_build_object('user', user_id, 'target', target, 'since', since)) from public.friend_upsets where group_id = g), '[]'::json);
end $$;

-- الرسالة الخاصة: قيد «مزعوج منك»: غير المزعوج يرسل رسالتين بالساعة فقط
create or replace function public.send_friend_msg(p_body text, p_to uuid default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); v bigint;
begin
  if g is null then raise exception 'AUTH'; end if;
  if p_body is null or char_length(trim(p_body)) = 0 or char_length(p_body) > 4000 then raise exception 'BODY'; end if;
  if p_to is not null then
    if p_to = auth.uid() or not exists (select 1 from public.friend_members where group_id = g and user_id = p_to and left_at is null) then
      raise exception 'AUTH'; end if;
    if exists (select 1 from public.friend_blocks where (blocker = p_to and blocked = auth.uid()) or (blocker = auth.uid() and blocked = p_to)) then
      raise exception 'BLOCKED'; end if;
    if exists (select 1 from public.friend_upsets where group_id = g and user_id = p_to and target = auth.uid())
       and (select count(*) from public.friend_msgs where group_id = g and sender = auth.uid() and recipient = p_to
             and created_at > now() - interval '1 hour') >= 2 then
      raise exception 'UPSET_LIMIT'; end if;
  end if;
  insert into public.friend_msgs (group_id, sender, recipient, body) values (g, auth.uid(), p_to, trim(p_body)) returning id into v;
  return v;
end $$;

-- الخروج: بعد 30 يوماً تُحذف رسائل الخارج وذكرياته وكل ما يخصه
create function public.friend_purge(p_group uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare gone uuid[];
begin
  select array_agg(user_id) into gone from public.friend_members where group_id = p_group and left_at < now() - interval '30 days';
  if gone is null then return; end if;
  delete from public.friend_msgs where group_id = p_group and (sender = any (gone) or recipient = any (gone));
  delete from public.friend_memories where group_id = p_group and (saved_by = any (gone) or author = any (gone));
  delete from public.friend_upsets where group_id = p_group and (user_id = any (gone) or target = any (gone));
  delete from public.friend_members where group_id = p_group and user_id = any (gone);
end $$;

create or replace function public.my_group() returns json
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then return null; end if;
  perform public.friend_purge(g);
  return (select json_build_object('id', f.id, 'name', f.name,
    'members', (select json_agg(json_build_object('id', p.id, 'name', p.name, 'gender', p.gender, 'seat', m.seat,
        'blocked', exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = p.id)) order by m.seat)
      from public.friend_members m join public.profiles p on p.id = m.user_id where m.group_id = g and m.left_at is null),
    'former', coalesce((select json_agg(json_build_object('id', p.id, 'name', p.name))
      from public.friend_members m join public.profiles p on p.id = m.user_id where m.group_id = g and m.left_at is not null), '[]'::json))
    from public.friend_groups f where f.id = g);
end $$;

create or replace function public.list_friend_msgs(p_with uuid default null, p_after bigint default 0) returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x order by x.id) from (
    select m.id, m.sender, m.recipient, case when m.deleted then null else m.body end as body, m.deleted, m.created_at,
        exists (select 1 from public.friend_members f where f.group_id = g and f.user_id = m.sender and f.left_at is not null) as faded
      from public.friend_msgs m
     where m.group_id = g and m.id > p_after
       and ((p_with is null and m.recipient is null
             and not exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = m.sender))
         or (p_with is not null and ((m.sender = auth.uid() and m.recipient = p_with) or (m.sender = p_with and m.recipient = auth.uid()))))
     order by m.id desc limit 200) x), '[]'::json);
end $$;

revoke execute on function public.free_seat(uuid), public.friend_pair(uuid, uuid), public.ensure_key(text, int), public.my_garden_id(),
  public.my_pet_id(), public.bed_ok(int), public.friend_purge(uuid) from public, anon, authenticated;
revoke execute on function public.save_friend_memory(bigint), public.remove_friend_memory(bigint), public.friend_memories_list(),
  public.set_friend_upset(uuid), public.friend_upsets_list() from public, anon;
grant execute on function public.save_friend_memory(bigint), public.remove_friend_memory(bigint), public.friend_memories_list(),
  public.set_friend_upset(uuid), public.friend_upsets_list() to authenticated;

commit;
