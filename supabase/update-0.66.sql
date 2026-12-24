-- 0.73: AI limits (free 1 / Plus 4 per day) + behaviour insights (counts only, never content)
create or replace function public.ai_limit(p_user uuid) returns int
language sql stable security definer set search_path = public as $$
  select case when not public.paywall_on() or public.has_plus(p_user) then 4 else 1 end
$$;
revoke execute on function public.ai_limit(uuid) from public, anon, authenticated;

create function public.ai_insights() returns json
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); o uuid; me uuid := auth.uid(); c record; hrs int[] := array_fill(0, array[24]); r record; last_msg timestamptz;
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  for r in select extract(hour from created_at at time zone 'utc')::int h, count(*)::int n
           from messages where couple_id = cid and not deleted and created_at > now() - interval '30 days' group by 1 loop
    hrs[r.h + 1] := r.n;
  end loop;
  select max(created_at) into last_msg from messages where couple_id = cid and not deleted;
  return json_build_object(
    'hours_utc', hrs,
    'silent_days', case when last_msg is null then null else (now()::date - last_msg::date) end,
    'used30', json_build_object(
      'games', (select count(*) from games where couple_id = cid and updated_at > now() - interval '30 days'),
      'songs', (select count(*) from plays where couple_id = cid and created_at > now() - interval '30 days'),
      'gifts', (select count(*) from gifts g join couples cc on cc.id = cid where g.sender in (cc.a, cc.b) and g.created_at > now() - interval '30 days'),
      'drawings', (select count(*) from drawings where couple_id = cid and created_at > now() - interval '30 days'),
      'letters', (select count(*) from future_letters where couple_id = cid and created_at > now() - interval '30 days'),
      'jar', (select count(*) from jar_notes where couple_id = cid and created_at > now() - interval '30 days'),
      'daily', (select count(*) from daily_answers where couple_id = cid and created_at > now() - interval '30 days'),
      'touches', (select count(*) from touches where couple_id = cid and created_at > now() - interval '30 days'),
      'memories', (select count(*) from memories where couple_id = cid and created_at > now() - interval '30 days')
    ),
    'ever', json_build_object(
      'games', exists (select 1 from games where couple_id = cid),
      'songs', exists (select 1 from plays where couple_id = cid),
      'drawings', exists (select 1 from drawings where couple_id = cid),
      'letters', exists (select 1 from future_letters where couple_id = cid),
      'jar', exists (select 1 from jar_notes where couple_id = cid),
      'daily', exists (select 1 from daily_answers where couple_id = cid),
      'memories', exists (select 1 from memories where couple_id = cid),
      'occasions', exists (select 1 from occasions where couple_id = cid),
      'garden', exists (select 1 from garden_plots where couple_id = cid),
      'pet', exists (select 1 from pets where couple_id = cid)
    ));
end $$;
revoke execute on function public.ai_insights() from public, anon;
grant execute on function public.ai_insights() to authenticated;
