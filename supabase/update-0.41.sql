-- 0.41: المشرف: فلترة المستخدمين بالعمر وتاريخ التسجيل. لا يسجّل أي بيانات جديدة.
drop function public.admin_users(text);
create function public.admin_users(p_q text default '', p_age_min int default null,
  p_age_max int default null, p_since_days int default null) returns json
language plpgsql security definer set search_path = '' as $$
declare q text := lower(btrim(coalesce(p_q, '')));
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x) from (
    select p.id, p.name, u.email, public.is_banned(p.id) as banned, p.id = auth.uid() as me,
      array(select g.plan from public.plus_grants g where g.user_id = p.id and (g.until is null or g.until > now())) as plans,
      (select count(*) from public.user_warnings w where w.user_id = p.id) as warnings,
      extract(year from age(p.birth))::int as age, u.created_at
    from public.profiles p join auth.users u on u.id = p.id
    where (q = '' or position(q in lower(p.name)) > 0 or position(q in lower(u.email)) > 0)
      and (p_age_min is null or extract(year from age(p.birth)) >= p_age_min)
      and (p_age_max is null or extract(year from age(p.birth)) <= p_age_max)
      and (p_since_days is null or u.created_at > now() - make_interval(days => p_since_days))
    order by u.created_at desc limit 50) x), '[]'::json);
end $$;

revoke execute on function public.admin_users(text, int, int, int) from public, anon;
grant execute on function public.admin_users(text, int, int, int) to authenticated;
