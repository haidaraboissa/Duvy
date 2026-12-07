-- Duvy: تحديث 0.16 (حديقتنا بحقلين + وضع التجربة). يُشغّل مرة واحدة
-- وضع التجربة: كل "يوم" نمو = ثانية واحدة. للنسخة النهائية يكفي تغيير الرقم 1 إلى 86400 في دالة day_secs
-- (السقاية والسماد تبقى بمدتها الحقيقية: يومان وأسبوع)
begin;

create or replace function public.day_secs() returns double precision
language sql stable set search_path = '' as $$ select 1.0::double precision; $$;  -- ← النسخة النهائية: 86400.0

create or replace function public.plot_grown(p public.garden_plots) returns double precision
language sql stable set search_path = '' as $$
  select case when p.state <> 'planted' then 0
    when p.water_until is null or p.food_until is null then p.grown
    else least(public.flower_days(p.flower) * public.day_secs(),
      p.grown + greatest(0, coalesce(extract(epoch from least(now(), p.water_until, p.food_until) - p.checked_at), 0)))
  end;
$$;

create or replace function public.garden_get() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'now', now(),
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
declare cid uuid := public.my_couple_id(); p public.garden_plots; g double precision;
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
    insert into public.garden_harvests (couple_id, harvested_by, flower) values (cid, auth.uid(), p.flower);
    p.state := 'wild'; p.flower := null; p.grown := 0; p.water_until := null; p.food_until := null; p.checked_at := null;
  else raise exception 'GARDEN_STATE';
  end if;

  update public.garden_plots set state = p.state, flower = p.flower, grown = p.grown, water_until = p.water_until,
    food_until = p.food_until, checked_at = p.checked_at where couple_id = cid and slot = p_slot;
end $$;

create or replace function public.garden_due(p_couple uuid) returns bigint
language sql stable set search_path = '' as $$
  select coalesce(floor(extract(epoch from max(t))), 0)::bigint from (
    select case when bloom <= dry and bloom <= now() then bloom when dry <= now() then dry end as t
    from (select p.checked_at + make_interval(secs => public.flower_days(p.flower) * public.day_secs() - p.grown) as bloom,
        least(coalesce(p.water_until, p.checked_at), coalesce(p.food_until, p.checked_at)) as dry
      from public.garden_plots p where p.couple_id = p_couple and p.state = 'planted') q
  ) x;
$$;

revoke execute on function public.day_secs() from public, anon, authenticated;

commit;
