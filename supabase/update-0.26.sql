-- 0.26: وضع الأصدقاء: مجموعة حتى 4 أشخاص، دردشة جماعية وخاصة، إبلاغ وحظر
begin;

alter table public.profiles add column mode text not null default 'couple' check (mode in ('couple','friends'));

create table public.friend_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.friend_members (
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  primary key (group_id, user_id)
);
create unique index friend_one_group on public.friend_members (user_id) where left_at is null;
create table public.friend_codes (
  code text primary key,
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  expires_at timestamptz not null
);
create table public.friend_msgs (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  sender uuid not null references public.profiles(id) on delete cascade,
  recipient uuid references public.profiles(id) on delete cascade,
  body text check (char_length(body) between 1 and 4000),
  deleted boolean not null default false,
  created_at timestamptz not null default now(),
  check (recipient is distinct from sender)
);
create index friend_msgs_group on public.friend_msgs (group_id, id);
create table public.friend_reads (
  user_id uuid not null references public.profiles(id) on delete cascade,
  scope uuid not null,
  last_id bigint not null default 0,
  primary key (user_id, scope)
);
create table public.friend_blocks (
  blocker uuid not null references public.profiles(id) on delete cascade,
  blocked uuid not null references public.profiles(id) on delete cascade,
  primary key (blocker, blocked),
  check (blocker <> blocked)
);
create table public.friend_reports (
  id bigint generated always as identity primary key,
  reporter uuid not null references public.profiles(id) on delete cascade,
  reported uuid not null references public.profiles(id) on delete cascade,
  msg_id bigint,
  reason text check (char_length(reason) <= 500),
  created_at timestamptz not null default now()
);
alter table public.friend_groups enable row level security;
alter table public.friend_members enable row level security;
alter table public.friend_codes enable row level security;
alter table public.friend_msgs enable row level security;
alter table public.friend_reads enable row level security;
alter table public.friend_blocks enable row level security;
alter table public.friend_reports enable row level security;

-- المجموعة الحالية للمستخدم (معرّفها)
create or replace function public.my_group_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select group_id from public.friend_members where user_id = auth.uid() and left_at is null;
$$;

create or replace function public.set_mode(p_mode text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_mode not in ('couple','friends') then raise exception 'MODE'; end if;
  if not exists (select 1 from public.profiles where id = auth.uid()) then raise exception 'AUTH'; end if;
  if public.my_couple() is not null or public.my_group_id() is not null then raise exception 'MODE_LOCKED'; end if;
  update public.profiles set mode = p_mode where id = auth.uid();
end $$;

create or replace function public.new_friend_code(p_group uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare v text;
begin
  loop
    v := lpad((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint % 1000000)::text, 6, '0');
    exit when not exists (select 1 from public.friend_codes where code = v);
  end loop;
  delete from public.friend_codes where group_id = p_group;
  insert into public.friend_codes values (v, p_group, now() + interval '24 hours');
  return v;
end $$;

create or replace function public.create_group(p_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare g uuid;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and mode = 'friends') then raise exception 'MODE'; end if;
  if public.my_group_id() is not null then raise exception 'IN_GROUP'; end if;
  insert into public.friend_groups (name, created_by) values (trim(p_name), auth.uid()) returning id into g;
  insert into public.friend_members (group_id, user_id) values (g, auth.uid());
  return public.new_friend_code(g);
end $$;

create or replace function public.group_code() returns text
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return public.new_friend_code(g);
end $$;

create or replace function public.join_group(p_code text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare g uuid;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and mode = 'friends') then raise exception 'MODE'; end if;
  if public.my_group_id() is not null then raise exception 'IN_GROUP'; end if;
  select group_id into g from public.friend_codes where code = p_code and expires_at > now();
  if g is null then return false; end if;
  if (select count(*) from public.friend_members where group_id = g and left_at is null) >= 4 then raise exception 'GROUP_FULL'; end if;
  insert into public.friend_members (group_id, user_id) values (g, auth.uid())
    on conflict (group_id, user_id) do update set left_at = null, joined_at = now();
  return true;
end $$;

create or replace function public.leave_group() returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.friend_members set left_at = now() where user_id = auth.uid() and left_at is null;
end $$;

create or replace function public.my_group() returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then return null; end if;
  return (select json_build_object('id', f.id, 'name', f.name,
    'members', (select json_agg(json_build_object('id', p.id, 'name', p.name, 'gender', p.gender,
        'blocked', exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = p.id)) order by m.joined_at)
      from public.friend_members m join public.profiles p on p.id = m.user_id where m.group_id = g and m.left_at is null))
    from public.friend_groups f where f.id = g);
end $$;

create or replace function public.send_friend_msg(p_body text, p_to uuid default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); v bigint;
begin
  if g is null then raise exception 'AUTH'; end if;
  if p_body is null or char_length(trim(p_body)) = 0 or char_length(p_body) > 4000 then raise exception 'BODY'; end if;
  if p_to is not null then
    if p_to = auth.uid() or not exists (select 1 from public.friend_members where group_id = g and user_id = p_to and left_at is null) then
      raise exception 'AUTH'; end if;
    if exists (select 1 from public.friend_blocks where (blocker = p_to and blocked = auth.uid()) or (blocker = auth.uid() and blocked = p_to)) then
      raise exception 'BLOCKED'; end if;
  end if;
  insert into public.friend_msgs (group_id, sender, recipient, body) values (g, auth.uid(), p_to, trim(p_body)) returning id into v;
  return v;
end $$;

-- رسائل الدردشة: p_with = null للجماعية، أو معرّف الصديق للخاصة
create or replace function public.list_friend_msgs(p_with uuid default null, p_after bigint default 0) returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x order by x.id) from (
    select m.id, m.sender, m.recipient, case when m.deleted then null else m.body end as body, m.deleted, m.created_at
      from public.friend_msgs m
     where m.group_id = g and m.id > p_after
       and ((p_with is null and m.recipient is null
             and not exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = m.sender))
         or (p_with is not null and ((m.sender = auth.uid() and m.recipient = p_with) or (m.sender = p_with and m.recipient = auth.uid()))))
     order by m.id desc limit 200) x), '[]'::json);
end $$;

create or replace function public.delete_friend_msg(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.friend_msgs set deleted = true, body = null where id = p_id and sender = auth.uid();
end $$;

-- عدد غير المقروء لكل محادثة: مفتاح المجموعة 'group' ولكل صديق معرّفه
create or replace function public.friend_unread() returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); res jsonb := '{}';
begin
  if g is null then return '{}'::json; end if;
  res := jsonb_build_object('group', (select count(*) from public.friend_msgs m
      where m.group_id = g and m.recipient is null and m.sender <> auth.uid()
        and m.id > coalesce((select last_id from public.friend_reads where user_id = auth.uid() and scope = g), 0)
        and not exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = m.sender)));
  select res || coalesce(jsonb_object_agg(s.sender::text, s.n), '{}') into res from (
    select m.sender, count(*) n from public.friend_msgs m
     where m.group_id = g and m.recipient = auth.uid()
       and m.id > coalesce((select last_id from public.friend_reads where user_id = auth.uid() and scope = m.sender), 0)
     group by m.sender) s;
  return res::json;
end $$;

create or replace function public.friend_read(p_with uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); sc uuid; top bigint;
begin
  if g is null then return; end if;
  sc := coalesce(p_with, g);
  select coalesce(max(id), 0) into top from public.friend_msgs where group_id = g
    and ((p_with is null and recipient is null) or (p_with is not null and sender = p_with and recipient = auth.uid()));
  insert into public.friend_reads (user_id, scope, last_id) values (auth.uid(), sc, top)
    on conflict (user_id, scope) do update set last_id = greatest(public.friend_reads.last_id, excluded.last_id);
end $$;

create or replace function public.block_friend(p_user uuid, p_on boolean default true) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_user = auth.uid() then raise exception 'AUTH'; end if;
  if p_on then
    insert into public.friend_blocks values (auth.uid(), p_user) on conflict do nothing;
  else
    delete from public.friend_blocks where blocker = auth.uid() and blocked = p_user;
  end if;
end $$;

create or replace function public.report_friend(p_user uuid, p_msg bigint default null, p_reason text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.my_group_id() is null or p_user = auth.uid() then raise exception 'AUTH'; end if;
  insert into public.friend_reports (reporter, reported, msg_id, reason) values (auth.uid(), p_user, p_msg, left(p_reason, 500));
end $$;

revoke execute on function public.my_group_id(), public.new_friend_code(uuid) from public, anon, authenticated;
revoke execute on function public.set_mode(text), public.create_group(text), public.group_code(), public.join_group(text),
  public.leave_group(), public.my_group(), public.send_friend_msg(text, uuid), public.list_friend_msgs(uuid, bigint),
  public.delete_friend_msg(bigint), public.friend_unread(), public.friend_read(uuid), public.block_friend(uuid, boolean),
  public.report_friend(uuid, bigint, text) from public, anon;
grant execute on function public.set_mode(text), public.create_group(text), public.group_code(), public.join_group(text),
  public.leave_group(), public.my_group(), public.send_friend_msg(text, uuid), public.list_friend_msgs(uuid, bigint),
  public.delete_friend_msg(bigint), public.friend_unread(), public.friend_read(uuid), public.block_friend(uuid, boolean),
  public.report_friend(uuid, bigint, text) to authenticated;

commit;
