-- 0.29: اشتقتلك ولامست قلبي لصديق محدد (داخل الدردشة الخاصة) مع إشعار داخل التطبيق
begin;

alter table public.friend_msgs add column kind text not null default 'text' check (kind in ('text','nudge','touch'));
alter table public.friend_msgs add column seen_at timestamptz;
create index friend_msgs_unseen on public.friend_msgs (recipient) where seen_at is null and kind <> 'text';

-- إرسال «اشتقتلك» (p_body = notify|alert) أو «لامست قلبي» إلى صديق واحد
create function public.send_friend_item(p_kind text, p_to uuid, p_body text default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); v bigint;
begin
  if g is null then raise exception 'AUTH'; end if;
  if p_kind not in ('nudge','touch') then raise exception 'BODY'; end if;
  if p_kind = 'nudge' and coalesce(p_body, 'notify') not in ('notify','alert') then raise exception 'BODY'; end if;
  if p_to is null or p_to = auth.uid() or not exists (select 1 from public.friend_members where group_id = g and user_id = p_to and left_at is null) then
    raise exception 'AUTH'; end if;
  if exists (select 1 from public.friend_blocks where (blocker = p_to and blocked = auth.uid()) or (blocker = auth.uid() and blocked = p_to)) then
    raise exception 'BLOCKED'; end if;
  perform pg_advisory_xact_lock(hashtext('fi' || auth.uid()::text));
  if p_kind = 'touch' and exists (select 1 from public.friend_msgs where group_id = g and sender = auth.uid() and recipient = p_to
       and kind = 'touch' and created_at > now() - interval '30 seconds') then raise exception 'TOUCH_SOON'; end if;
  if p_kind = 'nudge' and exists (select 1 from public.friend_msgs where group_id = g and sender = auth.uid() and recipient = p_to
       and kind = 'nudge' and created_at > now() - interval '2 minutes') then raise exception 'TOO_SOON:2'; end if;
  if exists (select 1 from public.friend_upsets where group_id = g and user_id = p_to and target = auth.uid())
     and (select count(*) from public.friend_msgs where group_id = g and sender = auth.uid() and recipient = p_to
           and created_at > now() - interval '1 hour') >= 2 then
    raise exception 'UPSET_LIMIT'; end if;
  insert into public.friend_msgs (group_id, sender, recipient, kind, body)
    values (g, auth.uid(), p_to, p_kind, case when p_kind = 'nudge' then coalesce(p_body, 'notify') else '💗' end) returning id into v;
  return v;
end $$;

-- الإشعارات الجديدة لي (اشتقتلك / لامست قلبي) وتعليمها مقروءة
create function public.friend_take_pings() returns json
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); r json;
begin
  if g is null then return '[]'::json; end if;
  select coalesce(json_agg(x order by x.id), '[]'::json) into r from (
    select id, sender, kind, body, created_at from public.friend_msgs
     where group_id = g and recipient = auth.uid() and kind <> 'text' and seen_at is null and not deleted
       and created_at > now() - interval '1 day'
       and not exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = sender)
     order by id limit 20) x;
  update public.friend_msgs set seen_at = now()
   where group_id = g and recipient = auth.uid() and kind <> 'text' and seen_at is null;
  return r;
end $$;

create or replace function public.list_friend_msgs(p_with uuid default null, p_after bigint default 0) returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x order by x.id) from (
    select m.id, m.sender, m.recipient, m.kind, case when m.deleted then null else m.body end as body, m.deleted, m.created_at,
        exists (select 1 from public.friend_members f where f.group_id = g and f.user_id = m.sender and f.left_at is not null) as faded
      from public.friend_msgs m
     where m.group_id = g and m.id > p_after
       and ((p_with is null and m.recipient is null
             and not exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = m.sender))
         or (p_with is not null and ((m.sender = auth.uid() and m.recipient = p_with) or (m.sender = p_with and m.recipient = auth.uid()))))
     order by m.id desc limit 200) x), '[]'::json);
end $$;

revoke execute on function public.send_friend_item(text, uuid, text), public.friend_take_pings() from public, anon;
grant execute on function public.send_friend_item(text, uuid, text), public.friend_take_pings() to authenticated;

commit;
