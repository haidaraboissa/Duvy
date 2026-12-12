-- 0.31: صور وفيديو وصوت وملفات في دردشة الأصدقاء (تُحفظ على الأجهزة، والسيرفر ينقلها ثم يحذفها بعد استلام الجميع)
begin;

alter table public.friend_msgs drop constraint friend_msgs_kind_check;
alter table public.friend_msgs add constraint friend_msgs_kind_check
  check (kind in ('text','nudge','touch','gift','drawing','image','video','audio','file'));
alter table public.friend_msgs add column media_path text;

create table public.friend_media_acks (
  msg_id bigint not null references public.friend_msgs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (msg_id, user_id)
);
alter table public.friend_media_acks enable row level security;

create function public.send_friend_media(p_to uuid, p_kind text, p_path text, p_caption text default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); v bigint;
begin
  if g is null then raise exception 'AUTH'; end if;
  if p_kind not in ('image','video','audio','file') then raise exception 'BODY'; end if;
  if p_path is null or p_path not like 'f/' || g::text || '/%' or char_length(p_path) > 200 then raise exception 'BODY'; end if;
  if p_to is not null then
    if p_to = auth.uid() or not exists (select 1 from public.friend_members where group_id = g and user_id = p_to and left_at is null) then
      raise exception 'AUTH'; end if;
    if exists (select 1 from public.friend_blocks where (blocker = p_to and blocked = auth.uid()) or (blocker = auth.uid() and blocked = p_to)) then
      raise exception 'BLOCKED'; end if;
    if exists (select 1 from public.friend_upsets where group_id = g and user_id = p_to and target = auth.uid())
       and (select count(*) from public.friend_msgs where group_id = g and sender = auth.uid() and recipient = p_to
             and created_at > now() - interval '1 hour') >= 2 then
      raise exception 'UPSET_LIMIT'; end if;
  end if;
  if (select count(*) from public.friend_msgs where sender = auth.uid() and media_path is not null and created_at > now() - interval '1 minute') >= 10 then
    raise exception 'TOO_SOON:1'; end if;
  insert into public.friend_msgs (group_id, sender, recipient, kind, body, media_path)
    values (g, auth.uid(), p_to, p_kind, nullif(left(trim(coalesce(p_caption, '')), 200), ''), p_path) returning id into v;
  return v;
end $$;

-- هل استلمها كل من يجب أن يستلمها؟
create function public.friend_media_complete(p_id bigint) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare m public.friend_msgs; need int; got int;
begin
  select * into m from public.friend_msgs where id = p_id;
  if m.id is null then return true; end if;
  need := case when m.recipient is not null then 1
    else (select count(*) from public.friend_members where group_id = m.group_id and left_at is null and user_id <> m.sender) end;
  got := (select count(*) from public.friend_media_acks a
           join public.friend_members f on f.group_id = m.group_id and f.user_id = a.user_id and f.left_at is null where a.msg_id = p_id);
  return got >= need;
end $$;

create function public.friend_media_ack(p_id bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); m public.friend_msgs;
begin
  select * into m from public.friend_msgs
   where id = p_id and group_id = g and media_path is not null and sender <> auth.uid() and (recipient is null or recipient = auth.uid());
  if m.id is null then raise exception 'AUTH'; end if;
  insert into public.friend_media_acks (msg_id, user_id) values (p_id, auth.uid()) on conflict do nothing;
  return public.friend_media_complete(p_id);
end $$;

-- صلاحيات التخزين: مسار المجموعة f/<group>/...
create function public.friend_path_ok(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select split_part(p_name, '/', 1) = 'f' and split_part(p_name, '/', 2) = public.my_group_id()::text;
$$;
create function public.friend_media_done(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.friend_path_ok(p_name) and (
    not exists (select 1 from public.friend_msgs where media_path = p_name)
    or exists (select 1 from public.friend_msgs where media_path = p_name and public.friend_media_complete(id)));
$$;
create policy friend_media_read on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.friend_path_ok(name));
create policy friend_media_add on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.friend_path_ok(name));
create policy friend_media_remove on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.friend_media_done(name));

create or replace function public.list_friend_msgs(p_with uuid default null, p_after bigint default 0) returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x order by x.id) from (
    select m.id, m.sender, m.recipient, m.kind, case when m.deleted then null else m.body end as body, m.deleted, m.created_at,
        case when m.deleted then null else m.media_path end as media_path,
        exists (select 1 from public.friend_members f where f.group_id = g and f.user_id = m.sender and f.left_at is not null) as faded
      from public.friend_msgs m
     where m.group_id = g and m.id > p_after
       and ((p_with is null and m.recipient is null
             and not exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = m.sender))
         or (p_with is not null and ((m.sender = auth.uid() and m.recipient = p_with) or (m.sender = p_with and m.recipient = auth.uid()))))
     order by m.id desc limit 200) x), '[]'::json);
end $$;

-- الإشعارات: نفس السابق مع الوسائط الخاصة (والرسائل النصية لا تُشعَر)
create or replace function public.friend_take_pings() returns json
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); r json;
begin
  if g is null then return '[]'::json; end if;
  select coalesce(json_agg(x order by x.at), '[]'::json) into r from (
    select id, sender, kind, body, created_at as at from public.friend_msgs
     where group_id = g and recipient = auth.uid() and kind <> 'text' and seen_at is null and not deleted
       and created_at > now() - interval '1 day'
       and not exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = sender)
    union all
    select id, sender, 'letter'::text, null::text, open_at from public.friend_letters
     where group_id = g and recipient = auth.uid() and not notified and open_at <= now()
       and not exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = sender)
     order by at limit 20) x;
  update public.friend_msgs set seen_at = now()
   where group_id = g and recipient = auth.uid() and kind <> 'text' and seen_at is null;
  update public.friend_letters set notified = true
   where group_id = g and recipient = auth.uid() and not notified and open_at <= now();
  return r;
end $$;

revoke execute on function public.send_friend_media(uuid, text, text, text), public.friend_media_ack(bigint), public.friend_media_complete(bigint) from public, anon, authenticated;
grant execute on function public.send_friend_media(uuid, text, text, text), public.friend_media_ack(bigint) to authenticated;
revoke execute on function public.friend_path_ok(text), public.friend_media_done(text) from public, anon;
grant execute on function public.friend_path_ok(text), public.friend_media_done(text) to authenticated;

commit;
