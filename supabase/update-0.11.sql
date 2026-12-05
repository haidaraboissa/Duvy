-- Duvy: تحديث 0.11 (حيواننا الأليف). يُشغّل مرة واحدة، بعد 0.10
begin;

-- حيوان واحد مشترك. القيم من 0 إلى 100 محسوبة عند checked_at
create table public.pets (
  couple_id uuid primary key references public.couples(id) on delete cascade,
  kind text not null check (kind in ('cat','dog','rabbit','fish','bird')),
  name text not null check (char_length(name) between 1 and 20),
  food double precision not null default 70,
  water double precision not null default 70,
  fun double precision not null default 70,
  clean double precision not null default 90,
  energy double precision not null default 80,
  xp int not null default 0,
  wear text not null default '' check (wear in ('','bow','hat','glasses','crown')),
  sleep_until timestamptz,
  last_by uuid,
  last_action text,
  checked_at timestamptz not null default now(),
  born_at timestamptz not null default now()
);
alter table public.pets enable row level security;
revoke all on public.pets from anon, authenticated;

-- النقص بالساعة: الأكل يفرغ بنحو 36 ساعة، الماء 30، اللعب 48، النظافة 4 أيام
create function public.pet_now(p public.pets) returns public.pets
language plpgsql stable set search_path = '' as $$
declare h double precision := extract(epoch from now() - p.checked_at) / 3600;
        s double precision := case when p.sleep_until is null then 0  -- ساعات النوم ضمن المدة
          else greatest(0, extract(epoch from least(now(), p.sleep_until) - p.checked_at) / 3600) end;
begin
  p.food := greatest(0, p.food - h * 2.8);
  p.water := greatest(0, p.water - h * 3.3);
  p.fun := greatest(0, p.fun - h * 2.1);
  p.clean := greatest(0, p.clean - h * 1.05);
  p.energy := least(100, greatest(0, least(100, p.energy + s * 25) - (h - s) * 3));
  if p.sleep_until <= now() then p.sleep_until := null; end if;
  p.checked_at := now();
  return p;
end $$;

create function public.pet_get() returns json
language sql stable security definer set search_path = '' as $$
  select row_to_json(public.pet_now(p)) from public.pets p where p.couple_id = public.my_couple_id();
$$;

create function public.pet_choose(p_kind text, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id();
begin
  if cid is null then raise exception 'AUTH'; end if;
  insert into public.pets (couple_id, kind, name) values (cid, p_kind, btrim(p_name)) on conflict do nothing;
  if not found then raise exception 'PET_EXISTS'; end if;
end $$;

create function public.pet_care(p_action text) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.pets; gain double precision := 0;
begin
  select * into p from public.pets where couple_id = public.my_couple_id() for update;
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

-- الإكسسوارات تُفتح بالنقاط
create function public.pet_wear(p_wear text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.pets set wear = p_wear where couple_id = public.my_couple_id()
    and xp >= case p_wear when '' then 0 when 'bow' then 50 when 'hat' then 150 when 'glasses' then 300 when 'crown' then 600 end;
  if not found then raise exception 'PET_LOCKED'; end if;
end $$;

-- آخر لحظة نزل فيها أحد الاحتياجات تحت الربع (للإشعار)
create function public.pet_due(p_couple uuid) returns bigint
language sql stable set search_path = '' as $$
  select coalesce(floor(extract(epoch from max(t))), 0)::bigint from (
    select p.checked_at + make_interval(secs => (v.value - 25) / v.rate * 3600) as t
    from public.pets p, lateral (values (p.food, 2.8), (p.water, 3.3), (p.fun, 2.1), (p.clean, 1.05)) v(value, rate)
    where p.couple_id = p_couple and v.value > 25
  ) x where t <= now();
$$;

-- ===== إشعار الحيوان =====
create or replace function public.device_poll(p_key text) returns json
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := public.device_user(p_key); c public.couples; other uuid; ph text; cy public.cycles; day int;
begin
  if me is null then return json_build_object('revoked', true); end if;
  select * into c from public.couples where active and me in (a, b) limit 1;
  if not found then return json_build_object('paired', false); end if;
  other := case when c.a = me then c.b else c.a end;
  -- مرحلة المزاج فقط إذا وافقت صاحبتها على المشاركة
  select * into cy from public.cycles where user_id = other and share;
  if found then
    day := current_date - cy.last_start + 1;
    if day between 1 and cy.cycle_len then
      ph := case when day <= cy.period_len then 'rest' when day > cy.cycle_len - 5 then 'soft'
        when day between cy.cycle_len - 16 and cy.cycle_len - 13 then 'glow'
        when day < cy.cycle_len - 14 then 'up' else 'calm' end;
    end if;
  end if;
  return json_build_object(
    'paired', true,
    'name', (select name from public.profiles where id = other),
    'message', (select coalesce(max(id), 0) from public.messages where couple_id = c.id and sender = other
      and not deleted and not coalesce(body like '📍 https://maps.google.com/%', false)),
    'location', (select coalesce(max(id), 0) from public.messages where couple_id = c.id and sender = other
      and not deleted and body like '📍 https://maps.google.com/%'),
    'gift', (select coalesce(max(id), 0) from public.gifts where recipient = me and sender = other),
    'featured', (select kind from public.gifts where recipient = me and featured limit 1),
    'nudge', (select json_build_object('id', id, 'style', style) from public.nudges
      where couple_id = c.id and sender = other and seen_at is null order by id desc limit 1),
    'drawing', (select max(id) from public.drawings where couple_id = c.id and sender = other and seen_at is null and preview is not null),
    'upset', (select since from public.upsets where couple_id = c.id and user_id = other),
    'play', (select coalesce(max(id), 0) from public.plays where couple_id = c.id and sender = other and status = 'pending'),
    'touch', (select coalesce(max(id), 0) from public.touches where couple_id = c.id and sender = other),
    'letter', (select coalesce(floor(extract(epoch from max(open_at))), 0)::bigint from public.future_letters
      where couple_id = c.id and sender = other and open_at <= now()),
    'game', public.game_news_of(me),
    -- رقم موعد التذكير الحالي (07:00 و19:00 UTC)، نفسه للطرفين
    'remind', (select case when to_timestamp(floor((extract(epoch from now()) - 25200) / 43200) * 43200 + 25200) > u.since
        then floor((extract(epoch from now()) - 25200) / 43200)::bigint else 0 end
      from public.upsets u where u.couple_id = c.id),
    'garden', public.garden_due(c.id),
    'pet', public.pet_due(c.id),
    'mood', ph);
end $$;

revoke execute on function public.pet_now(public.pets), public.pet_get(), public.pet_choose(text, text),
  public.pet_care(text), public.pet_wear(text), public.pet_due(uuid) from public, anon, authenticated;
grant execute on function public.pet_get(), public.pet_choose(text, text), public.pet_care(text),
  public.pet_wear(text) to authenticated;

commit;
