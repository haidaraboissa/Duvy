-- 0.40: المشرف: بحث عن مستخدم، وإنذاره أو حظره مباشرة. يعتمد على 0.38 و0.39.
create function public.admin_users(p_q text default '') returns json
language plpgsql security definer set search_path = '' as $$
declare q text := lower(btrim(coalesce(p_q, '')));
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x) from (
    select p.id, p.name, u.email, public.is_banned(p.id) as banned, p.id = auth.uid() as me,
      array(select g.plan from public.plus_grants g where g.user_id = p.id and (g.until is null or g.until > now())) as plans,
      (select count(*) from public.user_warnings w where w.user_id = p.id) as warnings
    from public.profiles p join auth.users u on u.id = p.id
    where q = '' or position(q in lower(p.name)) > 0 or position(q in lower(u.email)) > 0
    order by u.created_at desc limit 50) x), '[]'::json);
end $$;

create function public.admin_user_act(p_user uuid, p_action text, p_days int default null, p_note text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  if p_action not in ('warn', 'ban') or p_user = auth.uid() or (p_days is not null and p_days < 1)
     or not exists (select 1 from public.profiles where id = p_user) then raise exception 'BODY'; end if;
  if p_action = 'warn' then
    insert into public.user_warnings (user_id, note) values (p_user, nullif(left(btrim(p_note), 500), ''));
  else
    insert into public.user_bans (user_id, until, reason)
      values (p_user, now() + make_interval(days => p_days), left(p_note, 500))
      on conflict (user_id) do update set until = excluded.until, reason = excluded.reason, created_at = now();
  end if;
end $$;

revoke execute on function public.admin_users(text), public.admin_user_act(uuid, text, int, text) from public, anon;
grant execute on function public.admin_users(text), public.admin_user_act(uuid, text, int, text) to authenticated;
