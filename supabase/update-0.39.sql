-- 0.39: المشرف: منح Duvy+ وسحبه، وأرقام التطبيق. يعتمد على 0.38 فقط.
-- جدول المنح يُنشأ هنا إن لم يكن موجوداً؛ المنح لا يؤثر على شيء قبل تطبيق 0.37.
create table if not exists public.plus_grants (
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null check (plan in ('couple', 'group')),
  until timestamptz,
  primary key (user_id, plan)
);
alter table public.plus_grants enable row level security;
revoke all on public.plus_grants from anon, authenticated;

create function public.admin_grant(p_email text, p_plan text) returns text
language plpgsql security definer set search_path = '' as $$
declare v uuid; n text;
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  if p_plan not in ('couple', 'group') then raise exception 'BODY'; end if;
  select p.id, p.name into v, n from auth.users u join public.profiles p on p.id = u.id
    where lower(u.email) = lower(btrim(p_email)) limit 1;
  if v is null then raise exception 'NO_USER'; end if;
  insert into public.plus_grants (user_id, plan) values (v, p_plan)
    on conflict (user_id, plan) do update set until = null;
  return n;
end $$;

create function public.admin_revoke(p_user uuid, p_plan text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  delete from public.plus_grants where user_id = p_user and plan = p_plan;
end $$;

create function public.admin_grants() returns json
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x) from (
    select g.user_id, g.plan, p.name, u.email from public.plus_grants g
    join public.profiles p on p.id = g.user_id join auth.users u on u.id = g.user_id
    where g.until is null or g.until > now() order by p.name) x), '[]'::json);
end $$;

-- أعداد فقط، بلا أي محتوى. «نشط» = أرسل رسالة خلال المدة
create function public.admin_stats() returns json
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  return (with sent as (
      select sender, created_at from public.messages where created_at > now() - interval '7 days'
      union all select sender, created_at from public.friend_msgs where created_at > now() - interval '7 days')
    select json_build_object(
      'users', (select count(*) from public.profiles),
      'new_week', (select count(*) from auth.users where created_at > now() - interval '7 days'),
      'couples', (select count(*) from public.couples where active),
      'groups', (select count(distinct group_id) from public.friend_members where left_at is null),
      'active_day', (select count(distinct sender) from sent where created_at > now() - interval '1 day'),
      'active_week', (select count(distinct sender) from sent),
      'new_reports', (select count(*) from public.friend_reports where status = 'new')));
end $$;

revoke execute on function public.admin_grant(text, text), public.admin_revoke(uuid, text),
  public.admin_grants(), public.admin_stats() from public, anon;
grant execute on function public.admin_grant(text, text), public.admin_revoke(uuid, text),
  public.admin_grants(), public.admin_stats() to authenticated;
