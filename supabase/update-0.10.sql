-- Duvy: تحديث 0.10 (حديقتنا). يُشغّل مرة واحدة
begin;

-- أيام النمو لكل زهرة: الأجمل تأخذ وقتاً أطول
create function public.flower_days(p text) returns int
language sql immutable set search_path = '' as $$
  select case p when 'daisy' then 21 when 'sunflower' then 24 when 'tulip' then 28 when 'carnation' then 32
    when 'lavender' then 36 when 'jasmine' then 40 when 'iris' then 44 when 'lily' then 48
    when 'rose' then 54 when 'orchid' then 60 end;
$$;

-- 6 أحواض مشتركة. الحوض غير الموجود هنا = أرض بدها تنظيف
create table public.garden_plots (
  couple_id uuid not null references public.couples(id) on delete cascade,
  slot int not null check (slot between 1 and 6),
  state text not null default 'wild' check (state in ('wild','clean','tilled','planted')),
  flower text,
  grown double precision not null default 0,  -- ثواني النمو الفعلي
  water_until timestamptz,
  food_until timestamptz,
  checked_at timestamptz,
  primary key (couple_id, slot),
  check ((state = 'planted') = (flower is not null))
);
create table public.garden_harvests (
  id bigint generated always as identity primary key,
  couple_id uuid not null references public.couples(id) on delete cascade,
  harvested_by uuid not null references public.profiles(id) on delete cascade,
  flower text not null,
  created_at timestamptz not null default now()
);
create index on public.garden_harvests (couple_id, flower);
alter table public.garden_plots enable row level security;
alter table public.garden_harvests enable row level security;
revoke all on public.garden_plots, public.garden_harvests from anon, authenticated;

-- النمو يُحسب فقط للوقت الذي كانت فيه الزهرة مسقية ومسمدة معاً
create function public.plot_grown(p public.garden_plots) returns double precision
language sql stable set search_path = '' as $$
  select case when p.state <> 'planted' then 0
    when p.water_until is null or p.food_until is null then p.grown  -- بلا ماء أو سماد لا تنمو
    else least(public.flower_days(p.flower) * 86400.0,
      p.grown + greatest(0, coalesce(extract(epoch from least(now(), p.water_until, p.food_until) - p.checked_at), 0)))
  end;
$$;

create function public.garden_get() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'now', now(),
    'plots', (select json_agg(json_build_object('slot', n, 'state', coalesce(p.state, 'wild'), 'flower', p.flower,
        'grown', case when p.state = 'planted' then public.plot_grown(p) else 0 end,
        'need', public.flower_days(p.flower) * 86400,
        'water_until', p.water_until, 'food_until', p.food_until) order by n)
      from generate_series(1, 6) n
      left join public.garden_plots p on p.slot = n and p.couple_id = public.my_couple_id()),
    'harvested', (select coalesce(json_object_agg(flower, total), '{}'::json) from
      (select flower, count(*) as total from public.garden_harvests where couple_id = public.my_couple_id() group by flower) x))
  where public.my_couple_id() is not null;
$$;

create function public.garden_act(p_slot int, p_action text, p_flower text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id(); p public.garden_plots; g double precision;
begin
  if cid is null then raise exception 'AUTH'; end if;
  insert into public.garden_plots (couple_id, slot) values (cid, p_slot) on conflict do nothing;
  select * into p from public.garden_plots where couple_id = cid and slot = p_slot for update;
  -- نثبت النمو الحاصل قبل أي تغيير
  if p.state = 'planted' then p.grown := public.plot_grown(p); p.checked_at := now(); end if;

  if p_action = 'clean' and p.state = 'wild' then p.state := 'clean';
  elsif p_action = 'till' and p.state = 'clean' then p.state := 'tilled';
  elsif p_action = 'plant' and p.state = 'tilled' and public.flower_days(p_flower) is not null then
    p.state := 'planted'; p.flower := p_flower; p.grown := 0; p.checked_at := now();
    p.water_until := null; p.food_until := null;
  elsif p_action = 'water' and p.state = 'planted' and p.grown < public.flower_days(p.flower) * 86400 then
    -- السقاية تكفي يومين، ويمكن تجديدها في آخر 12 ساعة
    if p.water_until > now() + interval '12 hours' then raise exception 'GARDEN_WET'; end if;
    p.water_until := now() + interval '2 days';
  elsif p_action = 'feed' and p.state = 'planted' and p.grown < public.flower_days(p.flower) * 86400 then
    -- السماد يكفي أسبوعاً، ويمكن تجديده في آخر يوم
    if p.food_until > now() + interval '1 day' then raise exception 'GARDEN_FED'; end if;
    p.food_until := now() + interval '7 days';
  elsif p_action = 'harvest' and p.state = 'planted' and p.grown >= public.flower_days(p.flower) * 86400 then
    insert into public.garden_harvests (couple_id, harvested_by, flower) values (cid, auth.uid(), p.flower);
    p.state := 'wild'; p.flower := null; p.grown := 0; p.water_until := null; p.food_until := null; p.checked_at := null;
  else raise exception 'GARDEN_STATE';
  end if;

  update public.garden_plots set state = p.state, flower = p.flower, grown = p.grown, water_until = p.water_until,
    food_until = p.food_until, checked_at = p.checked_at where couple_id = cid and slot = p_slot;
end $$;

-- وقت آخر حدث يحتاج انتباههم: زهرة تفتحت، أو احتاجت ماء أو سماد
create function public.garden_due(p_couple uuid) returns bigint
language sql stable set search_path = '' as $$
  select coalesce(floor(extract(epoch from max(t))), 0)::bigint from (
    select case when bloom <= dry and bloom <= now() then bloom when dry <= now() then dry end as t
    from (select p.checked_at + make_interval(secs => public.flower_days(p.flower) * 86400 - p.grown) as bloom,
        least(coalesce(p.water_until, p.checked_at), coalesce(p.food_until, p.checked_at)) as dry
      from public.garden_plots p where p.couple_id = p_couple and p.state = 'planted') q
  ) x;
$$;

-- ===== هدايا الورد: تُفتح بعد أول قطاف لنوعها =====
create or replace function public.send_gift(p_kind text) returns void
language plpgsql security definer set search_path = '' as $$
declare other uuid; cid uuid;
begin
  select id, case when a = auth.uid() then b else a end into cid, other
    from public.couples where active and auth.uid() in (a, b);
  if other is null then raise exception 'AUTH'; end if;
  if left(p_kind, 2) = 'f_' and not exists (select 1 from public.garden_harvests
      where couple_id = cid and flower = substr(p_kind, 3)) then raise exception 'GIFT_LOCKED'; end if;
  update public.gifts set featured = false where recipient = other;
  insert into public.gifts (sender, recipient, kind, featured) values (auth.uid(), other, p_kind, true);
end $$;

-- ===== القطاف يظهر في الذكريات =====
create or replace function public.memories_timeline(p_before timestamptz default null) returns json
language sql stable security definer set search_path = '' as $$
  with c as (select * from public.couples where id = public.my_couple_id()),
  items as (
    select case when s.message_id is null then 'photo' else 'saved' end as type,
      m.id, m.created_at as at, m.sender, m.kind, m.body, m.media_path, null::text as gift
    from c
    join public.messages m on m.couple_id = c.id
    left join public.memories s on s.couple_id = m.couple_id and s.message_id = m.id
    where not m.deleted and not (auth.uid() = any(m.hidden_by))
      and (s.message_id is not null or m.kind = 'image')
    union all
    select 'gift', g.id, g.created_at, g.sender, null, null, null, g.kind
    from c
    join public.gifts g on (g.sender = c.a and g.recipient = c.b) or (g.sender = c.b and g.recipient = c.a)
    union all
    select 'harvest', h.id, h.created_at, h.harvested_by, null, null, null, 'f_' || h.flower
    from c
    join public.garden_harvests h on h.couple_id = c.id
  )
  select coalesce(json_agg(row_to_json(x) order by x.at desc), '[]'::json) from (
    select * from items where p_before is null or at < p_before order by at desc limit 30
  ) x;
$$;

-- ===== إشعار الحديقة =====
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
    'mood', ph);
end $$;

revoke execute on function public.flower_days(text), public.plot_grown(public.garden_plots), public.garden_get(),
  public.garden_act(int, text, text), public.garden_due(uuid) from public, anon, authenticated;
grant execute on function public.garden_get(), public.garden_act(int, text, text) to authenticated;

commit;
