-- 0.38: الإشراف: نسخة دليل مع التبليغ، إيميل للمشرف، إنذار وحظر ورفع حظر.
-- لا يعتمد على 0.37. بعد التطبيق: أدخل سطر admin_config (إيميل المشرف)، ثم مفتاح Resend.
create table public.admin_config (
  id boolean primary key default true check (id),
  admin_email text not null,
  resend_key text
);
create table public.user_bans (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  until timestamptz,
  reason text,
  created_at timestamptz not null default now()
);
create table public.user_warnings (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  seen_at timestamptz
);
alter table public.admin_config enable row level security;
alter table public.user_bans enable row level security;
alter table public.user_warnings enable row level security;
revoke all on public.admin_config, public.user_bans, public.user_warnings from anon, authenticated;

alter table public.friend_reports
  add column msg_kind text,
  add column body text,
  add column status text not null default 'new' check (status in ('new', 'warned', 'banned', 'dismissed')),
  add column handled_at timestamptz;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users u join public.admin_config c on lower(u.email) = lower(c.admin_email)
    where u.id = auth.uid() and u.email_confirmed_at is not null);
$$;
create function public.is_banned(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_bans where user_id = p_user and (until is null or until > now()));
$$;

-- نسخة من الرسالة وقت التبليغ، فقط إذا كانت من المبلَّغ عنه ويراها المبلِّغ. وحد أقصى 10 تبليغات بالساعة
create function public.report_snapshot() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.friend_reports where reporter = new.reporter and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'TOO_SOON:60'; end if;
  new.status := 'new'; new.handled_at := null; new.msg_kind := null; new.body := null;
  select m.kind, m.body into new.msg_kind, new.body from public.friend_msgs m
    join public.friend_members f on f.group_id = m.group_id and f.user_id = new.reporter and f.left_at is null
    where m.id = new.msg_id and m.sender = new.reported
      and (m.recipient is null or m.recipient = new.reporter);
  return new;
end $$;
create trigger report_snapshot before insert on public.friend_reports
  for each row execute function public.report_snapshot();

-- الإيميل بلا نص الرسالة. أي خطأ بالإرسال لا يُفشل التبليغ
create function public.report_mail() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c public.admin_config;
begin
  select * into c from public.admin_config where id;
  if c.resend_key is null then return new; end if;
  begin
    perform net.http_post(
      url := 'https://api.resend.com/emails',
      headers := jsonb_build_object('Authorization', 'Bearer ' || c.resend_key, 'Content-Type', 'application/json'),
      body := jsonb_build_object('from', 'Duvy <onboarding@resend.dev>', 'to', jsonb_build_array(c.admin_email),
        'subject', 'Duvy: تبليغ جديد رقم ' || new.id,
        'text', 'وصل تبليغ جديد رقم ' || new.id || '. افتح Duvy ثم الإعدادات ثم «المشرف».'));
  exception when others then null;
  end;
  return new;
end $$;
create trigger report_mail after insert on public.friend_reports
  for each row execute function public.report_mail();

-- المحظور لا يرسل ولا يرتبط (يبقى يقرأ)
create function public.ban_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and public.is_banned(auth.uid()) then raise exception 'BANNED'; end if;
  return new;
end $$;
do $$ declare t text; begin
  foreach t in array array['messages','friend_msgs','drawings','friend_drawings','future_letters','friend_letters',
      'gifts','nudges','touches','plays','friend_plays','friend_games','couples','friend_groups','friend_members'] loop
    execute format('create trigger ban_guard before insert on public.%I for each row execute function public.ban_guard()', t);
  end loop;
end $$;
create trigger ban_guard_edit before update of body on public.messages for each row execute function public.ban_guard();
create trigger ban_guard_edit before update of body on public.friend_msgs for each row execute function public.ban_guard();
create trigger ban_guard_edit before update of name on public.profiles for each row execute function public.ban_guard();

create function public.am_admin() returns boolean
language sql stable security definer set search_path = '' as $$ select public.is_admin(); $$;

create function public.admin_reports() returns json
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  return json_build_object(
    'reports', coalesce((select json_agg(x) from (
      select r.id, r.created_at, r.status, r.reason, r.msg_kind, r.body,
        a.name as reporter, b.name as reported, r.reported as reported_id,
        public.is_banned(r.reported) as banned,
        (select count(*) from public.user_warnings w where w.user_id = r.reported) as warnings
      from public.friend_reports r
      join public.profiles a on a.id = r.reporter join public.profiles b on b.id = r.reported
      order by (r.status = 'new') desc, r.id desc limit 100) x), '[]'::json),
    'bans', coalesce((select json_agg(y) from (
      select n.user_id, p.name, n.until, n.reason from public.user_bans n join public.profiles p on p.id = n.user_id
      where n.until is null or n.until > now() order by n.created_at desc) y), '[]'::json));
end $$;

create function public.admin_act(p_report bigint, p_action text, p_days int default null, p_note text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.friend_reports;
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  select * into r from public.friend_reports where id = p_report for update;
  if r.id is null or p_action not in ('warn', 'ban', 'dismiss') then raise exception 'BODY'; end if;
  if p_action = 'warn' then
    insert into public.user_warnings (user_id, note) values (r.reported, nullif(left(btrim(p_note), 500), ''));
  elsif p_action = 'ban' then
    if r.reported = auth.uid() or (p_days is not null and p_days < 1) then raise exception 'BODY'; end if;
    insert into public.user_bans (user_id, until, reason)
      values (r.reported, now() + make_interval(days => p_days), left(p_note, 500))
      on conflict (user_id) do update set until = excluded.until, reason = excluded.reason, created_at = now();
  end if;
  update public.friend_reports set handled_at = now(),
    status = case p_action when 'warn' then 'warned' when 'ban' then 'banned' else 'dismissed' end
  where id = p_report;
end $$;

create function public.admin_unban(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  delete from public.user_bans where user_id = p_user;
end $$;

create function public.my_moderation() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('banned', public.is_banned(auth.uid()),
    'warning', (select json_build_object('id', id, 'note', note) from public.user_warnings
      where user_id = auth.uid() and seen_at is null order by id limit 1));
$$;
create function public.ack_warning(p_id bigint) returns void
language sql security definer set search_path = '' as $$
  update public.user_warnings set seen_at = now() where id = p_id and user_id = auth.uid();
$$;

revoke execute on function public.is_admin(), public.is_banned(uuid), public.report_snapshot(), public.report_mail(), public.ban_guard()
  from public, anon, authenticated;
revoke execute on function public.am_admin(), public.admin_reports(), public.admin_act(bigint, text, int, text),
  public.admin_unban(uuid), public.my_moderation(), public.ack_warning(bigint) from public, anon;
grant execute on function public.am_admin(), public.admin_reports(), public.admin_act(bigint, text, int, text),
  public.admin_unban(uuid), public.my_moderation(), public.ack_warning(bigint) to authenticated;
