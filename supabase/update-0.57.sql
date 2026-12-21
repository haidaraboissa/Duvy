-- 0.57: one cheap "pulse" call returns version tokens so the app can skip
-- repeated background reads when nothing changed. Read-only.
create or replace function public.couple_pulse() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); r jsonb;
begin
  if cid is null or me is null then return null; end if;
  select jsonb_build_object(
    'nudges',  (select coalesce(max(id),0)||':'||count(*) filter (where seen_at is null) from nudges where couple_id=cid),
    'touches', (select coalesce(max(id),0)||':'||count(*) filter (where seen_at is null) from touches where couple_id=cid),
    'letters', (select coalesce(max(id),0)||':'||count(*)||':'||count(*) filter (where seen_at is null)||':'||coalesce(max(open_at)::text,'') from future_letters where couple_id=cid),
    'plays',   (select coalesce(string_agg(id||status, ',' order by id desc),'') from (select id,status from plays where couple_id=cid order by id desc limit 3) p),
    'drawings',(select coalesce(max(id),0)||':'||count(*) filter (where seen_at is null) from drawings where couple_id=cid),
    'gifts',   (select coalesce(max(id),0)||':'||count(*)||':'||count(*) filter (where featured) from gifts where recipient=me),
    'upsets',  (select coalesce(user_id::text||since::text,'') from upsets where couple_id=cid),
    'occasions',(select coalesce(md5(string_agg(id||title||day::text||coalesce(remind_at::text,''), ',' order by id)),'') from occasions where couple_id=cid),
    'messages',(select coalesce(max(id),0) from messages where couple_id=cid and sender<>me)
  ) into r;
  return r;
end $$;
revoke execute on function public.couple_pulse() from public, anon;
grant execute on function public.couple_pulse() to authenticated;
