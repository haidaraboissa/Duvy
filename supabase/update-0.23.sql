-- Duvy: تحديث 0.23 (نقاط الأزهار وهدايا VIP). يُشغّل مرة واحدة
-- أول قطفة من كل نوع تفتح هديته. كل قطفة بعدها لنفس النوع تتحول إلى نقاط مشتركة للثنائي.
-- النقاط تزيد مع مدة النمو: أقصر زهرة = نصف سعر هدية VIP، وأطول زهرة = ثلاثة أرباعه
-- هدايا VIP: التاج والجوهرة بالدفع فقط (لاحقاً)، والباقي بالنقاط
begin;

create table public.couple_points (
  couple_id uuid primary key references public.couples(id) on delete cascade,
  points int not null default 0 check (points >= 0)
);
alter table public.couple_points enable row level security;
revoke all on public.couple_points from anon, authenticated;

create function public.vip_price() returns int
language sql immutable set search_path = '' as $$ select 200; $$;

create function public.flower_points(p text) returns int
language sql immutable set search_path = '' as $$
  select round(public.vip_price() * (0.5 + 0.25 * (public.flower_days(p) - 21) / 39.0))::int;
$$;

create or replace function public.garden_get() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'now', now(),
    'points', coalesce((select points from public.couple_points where couple_id = public.my_couple_id()), 0),
    'vip_price', public.vip_price(),
    'plots', (select json_agg(json_build_object('slot', n, 'state', coalesce(p.state, 'wild'), 'flower', p.flower,
        'grown', case when p.state = 'planted' then public.plot_grown(p) else 0 end,
        'need', public.flower_days(p.flower) * public.day_secs(),
        'water_until', p.water_until, 'food_until', p.food_until) order by n)
      from generate_series(1, 2) n
      left join public.garden_plots p on p.slot = n and p.couple_id = public.my_couple_id()),
    'harvested', (select coalesce(json_object_agg(flower, total), '{}'::json) from
      (select flower, count(*) as total from public.garden_harvests where couple_id = public.my_couple_id() group by flower) x))
  where public.my_couple_id() is not null;
$$;

create or replace function public.garden_act(p_slot int, p_action text, p_flower text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id(); p public.garden_plots; g double precision; seen int;
begin
  if cid is null then raise exception 'AUTH'; end if;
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

create or replace function public.send_gift(p_kind text) returns void
language plpgsql security definer set search_path = '' as $$
declare other uuid; cid uuid;
begin
  select id, case when a = auth.uid() then b else a end into cid, other
    from public.couples where active and auth.uid() in (a, b);
  if other is null then raise exception 'AUTH'; end if;
  if left(p_kind, 2) = 'f_' and not exists (select 1 from public.garden_harvests
      where couple_id = cid and flower = substr(p_kind, 3)) then raise exception 'GIFT_LOCKED'; end if;
  if p_kind in ('crown', 'gem') then raise exception 'GIFT_PAID'; end if;
  if p_kind in ('moon', 'star', 'lock', 'key', 'miss') then
    update public.couple_points set points = points - public.vip_price()
      where couple_id = cid and points >= public.vip_price();
    if not found then raise exception 'GIFT_POINTS'; end if;
  end if;
  update public.gifts set featured = false where recipient = other;
  insert into public.gifts (sender, recipient, kind, featured) values (auth.uid(), other, p_kind, true);
end $$;

revoke execute on function public.vip_price(), public.flower_points(text) from public, anon, authenticated;

commit;
