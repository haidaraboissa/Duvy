-- 0.42: إعلان لكل المستخدمين وإجبار التحديث. يعتمد على 0.38.
create table public.app_settings (
  id boolean primary key default true check (id),
  min_version int not null default 0 check (min_version >= 0),
  update_url text,
  notice_id bigint not null default 0,
  notice_body text
);
insert into public.app_settings default values;
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;

-- بيانات عامة بلا أي معلومات عن المستخدم، وتصل لشاشة الدخول أيضاً
create function public.app_config() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('min_version', min_version, 'update_url', update_url,
    'notice_id', notice_id, 'notice', notice_body) from public.app_settings where id;
$$;

create function public.admin_set_notice(p_body text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  p_body := nullif(left(btrim(p_body), 300), '');
  update public.app_settings set notice_body = p_body,
    notice_id = case when p_body is null then notice_id else notice_id + 1 end where id;
end $$;

create function public.admin_set_update(p_min int, p_url text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  p_url := nullif(btrim(p_url), '');
  if p_min is null or p_min < 0 or (p_min > 0 and p_url is null)
     or (p_url is not null and p_url !~ '^https://(play\.google\.com|github\.com)/') then raise exception 'BODY'; end if;
  update public.app_settings set min_version = p_min, update_url = p_url where id;
end $$;

revoke execute on function public.app_config(), public.admin_set_notice(text), public.admin_set_update(int, text) from public;
grant execute on function public.app_config() to anon, authenticated;
grant execute on function public.admin_set_notice(text), public.admin_set_update(int, text) to authenticated;
