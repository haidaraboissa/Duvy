-- 0.35: تعديل رسائل الأصدقاء، وفتح الإشعار على المحادثة
alter table public.friend_msgs add column if not exists edited_at timestamptz;

create function public.edit_friend_msg(p_id bigint, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare b text := btrim(coalesce(p_body, ''));
begin
  if public.my_group_id() is null then raise exception 'AUTH'; end if;
  if char_length(b) < 1 or char_length(b) > 4000 then raise exception 'BODY'; end if;
  update public.friend_msgs set body = b, edited_at = now()
   where id = p_id and sender = auth.uid() and group_id = public.my_group_id()
     and kind = 'text' and not deleted and body not like '📍 https://maps.google.com/%';
  if not found then raise exception 'NOT_EDITABLE'; end if;
end $$;

-- التعديلات منذ لحظة معينة (للدردشة المفتوحة)
create function public.list_friend_edits(p_with uuid default null, p_since timestamptz default null) returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x order by x.edited_at) from (
    select m.id, m.body, m.edited_at from public.friend_msgs m
     where m.group_id = g and m.edited_at is not null and not m.deleted
       and (p_since is null or m.edited_at > p_since) and m.created_at > now() - interval '3 days'
       and ((p_with is null and m.recipient is null
             and not exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = m.sender))
         or (p_with is not null and ((m.sender = auth.uid() and m.recipient = p_with) or (m.sender = p_with and m.recipient = auth.uid()))))
     order by m.edited_at desc limit 50) x), '[]'::json);
end $$;

create or replace function public.list_friend_msgs(p_with uuid default null, p_after bigint default 0) returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x order by x.id) from (
    select m.id, m.sender, m.recipient, m.kind, case when m.deleted then null else m.body end as body, m.deleted, m.created_at, m.edited_at,
        case when m.deleted then null else m.media_path end as media_path,
        exists (select 1 from public.friend_members f where f.group_id = g and f.user_id = m.sender and f.left_at is not null) as faded
      from public.friend_msgs m
     where m.group_id = g and m.id > p_after
       and ((p_with is null and m.recipient is null
             and not exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = m.sender))
         or (p_with is not null and ((m.sender = auth.uid() and m.recipient = p_with) or (m.sender = p_with and m.recipient = auth.uid()))))
     order by m.id desc limit 200) x), '[]'::json);
end $$;

-- الإشعار يحمل: هل الرسالة خاصة، لنفتح المحادثة الصحيحة
create or replace function public.friend_msg_push() returns trigger
language plpgsql security definer set search_path = '' as $$
declare rcpt uuid[]; k text;
begin
  if new.kind = 'text' then k := case when new.recipient is null then 'fr_push_grp' else 'fr_push_msg' end;
  elsif new.kind = 'nudge' then k := 'fr_ping_miss';
  elsif new.kind = 'touch' then k := 'fr_ping_touch';
  elsif new.kind = 'gift' then k := 'fr_ping_gift';
  elsif new.kind = 'drawing' then k := 'fr_ping_draw';
  else k := 'fr_ping_media'; end if;
  if new.recipient is not null then
    rcpt := array[new.recipient];
  else
    select coalesce(array_agg(m.user_id), '{}') into rcpt from public.friend_members m
     where m.group_id = new.group_id and m.left_at is null and m.user_id <> new.sender;
  end if;
  select coalesce(array_agg(r), '{}') into rcpt from unnest(rcpt) r
   where not exists (select 1 from public.friend_blocks b where b.blocker = r and b.blocked = new.sender);
  if array_length(rcpt, 1) is null then return new; end if;
  perform public.push_post(jsonb_build_object('t', k, 'sender', new.sender, 'to', to_jsonb(rcpt),
    'alert', (new.kind = 'nudge' and new.body = 'alert'), 'priv', (new.recipient is not null)));
  return new;
exception when others then return new;
end $$;

create or replace function public.friend_letters_push() returns void
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  for r in with u as (update public.friend_letters set pushed = true
           where pushed = false and open_at <= now() returning sender, recipient) select sender, recipient from u loop
    perform public.push_post(jsonb_build_object('t', 'fr_ping_letter', 'sender', r.sender,
      'to', jsonb_build_array(r.recipient), 'alert', false, 'priv', true));
  end loop;
end $$;

revoke execute on function public.edit_friend_msg(bigint, text), public.list_friend_edits(uuid, timestamptz) from public, anon;
grant execute on function public.edit_friend_msg(bigint, text), public.list_friend_edits(uuid, timestamptz) to authenticated;
