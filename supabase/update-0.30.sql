-- 0.30: هدايا ورسم ورسائل مستقبلية لصديق محدد
begin;

alter table public.friend_msgs drop constraint friend_msgs_kind_check;
alter table public.friend_msgs add constraint friend_msgs_kind_check check (kind in ('text','nudge','touch','gift','drawing'));

-- ===== الهدايا: نفس قواعد الحبيب (نقاط الأزهار مشتركة بالمجموعة) =====
create function public.send_friend_gift(p_to uuid, p_kind text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); cid uuid; v bigint;
begin
  if g is null then raise exception 'AUTH'; end if;
  if p_to is null or p_to = auth.uid() or not exists (select 1 from public.friend_members where group_id = g and user_id = p_to and left_at is null) then
    raise exception 'AUTH'; end if;
  if p_kind is null or char_length(p_kind) > 30 then raise exception 'BODY'; end if;
  if exists (select 1 from public.friend_blocks where (blocker = p_to and blocked = auth.uid()) or (blocker = auth.uid() and blocked = p_to)) then
    raise exception 'BLOCKED'; end if;
  perform pg_advisory_xact_lock(hashtext('fg' || auth.uid()::text));
  if (select count(*) from public.friend_msgs where sender = auth.uid() and kind = 'gift' and created_at > now() - interval '1 minute') >= 5 then
    raise exception 'TOO_SOON:1'; end if;
  if exists (select 1 from public.friend_upsets where group_id = g and user_id = p_to and target = auth.uid())
     and (select count(*) from public.friend_msgs where group_id = g and sender = auth.uid() and recipient = p_to
           and created_at > now() - interval '1 hour') >= 2 then
    raise exception 'UPSET_LIMIT'; end if;
  cid := public.my_garden_id();
  if left(p_kind, 2) = 'f_' and not exists (select 1 from public.garden_harvests where couple_id = cid and flower = substr(p_kind, 3)) then
    raise exception 'GIFT_LOCKED'; end if;
  if p_kind in ('crown', 'gem') then raise exception 'GIFT_PAID'; end if;
  if p_kind in ('moon', 'star', 'lock', 'key', 'miss', 'bear', 'ring', 'sun') then
    update public.couple_points set points = points - public.vip_price()
      where couple_id = cid and points >= public.vip_price();
    if not found then raise exception 'GIFT_POINTS'; end if;
  elsif p_kind not in ('heart','kiss','rose','letter','bouquet','love') and left(p_kind, 2) <> 'f_' then
    raise exception 'BODY';
  end if;
  insert into public.friend_msgs (group_id, sender, recipient, kind, body) values (g, auth.uid(), p_to, 'gift', p_kind) returning id into v;
  return v;
end $$;

-- ===== الرسم: نسخة مصغرة تُحفظ أسبوعين =====
create table public.friend_drawings (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  sender uuid not null references public.profiles(id) on delete cascade,
  recipient uuid not null references public.profiles(id) on delete cascade,
  preview text not null check (char_length(preview) < 300000),
  created_at timestamptz not null default now()
);
create index friend_drawings_g on public.friend_drawings (group_id, created_at);
alter table public.friend_drawings enable row level security;

create function public.friend_drawings_left() returns int
language sql stable security definer set search_path = '' as $$
  select greatest(0, 10 - count(*)::int) from public.friend_drawings
   where sender = auth.uid() and created_at > now() - interval '1 day';
$$;

create function public.send_friend_drawing(p_to uuid, p_preview text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); d bigint; v bigint;
begin
  if g is null then raise exception 'AUTH'; end if;
  if p_to is null or p_to = auth.uid() or not exists (select 1 from public.friend_members where group_id = g and user_id = p_to and left_at is null) then
    raise exception 'AUTH'; end if;
  if p_preview is null or p_preview not like 'data:image/%' then raise exception 'BODY'; end if;
  if exists (select 1 from public.friend_blocks where (blocker = p_to and blocked = auth.uid()) or (blocker = auth.uid() and blocked = p_to)) then
    raise exception 'BLOCKED'; end if;
  perform pg_advisory_xact_lock(hashtext('fd' || auth.uid()::text));
  if public.friend_drawings_left() = 0 then raise exception 'DRAW_LIMIT'; end if;
  if exists (select 1 from public.friend_upsets where group_id = g and user_id = p_to and target = auth.uid())
     and (select count(*) from public.friend_msgs where group_id = g and sender = auth.uid() and recipient = p_to
           and created_at > now() - interval '1 hour') >= 2 then
    raise exception 'UPSET_LIMIT'; end if;
  delete from public.friend_drawings where created_at < now() - interval '14 days';
  insert into public.friend_drawings (group_id, sender, recipient, preview) values (g, auth.uid(), p_to, p_preview) returning id into d;
  insert into public.friend_msgs (group_id, sender, recipient, kind, body) values (g, auth.uid(), p_to, 'drawing', d::text) returning id into v;
  return v;
end $$;

create function public.friend_drawing_get(p_id bigint) returns text
language sql stable security definer set search_path = '' as $$
  select preview from public.friend_drawings
   where id = p_id and group_id = public.my_group_id() and auth.uid() in (sender, recipient);
$$;

-- ===== الرسالة المستقبلية: نص فقط، لا يراها المستلم قبل موعدها =====
create table public.friend_letters (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  sender uuid not null references public.profiles(id) on delete cascade,
  recipient uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  open_at timestamptz not null,
  notified boolean not null default false,
  created_at timestamptz not null default now()
);
create index friend_letters_r on public.friend_letters (recipient, open_at);
alter table public.friend_letters enable row level security;

create function public.send_friend_letter(p_to uuid, p_body text, p_open_at timestamptz) returns bigint
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); v bigint;
begin
  if g is null then raise exception 'AUTH'; end if;
  if p_to is null or p_to = auth.uid() or not exists (select 1 from public.friend_members where group_id = g and user_id = p_to and left_at is null) then
    raise exception 'AUTH'; end if;
  if p_body is null or char_length(trim(p_body)) = 0 or char_length(p_body) > 4000 then raise exception 'BODY'; end if;
  if p_open_at is null or p_open_at < now() + interval '1 minute' or p_open_at > now() + interval '3 years' then raise exception 'LETTER_TIME'; end if;
  if exists (select 1 from public.friend_blocks where (blocker = p_to and blocked = auth.uid()) or (blocker = auth.uid() and blocked = p_to)) then
    raise exception 'BLOCKED'; end if;
  if (select count(*) from public.friend_letters where sender = auth.uid() and open_at > now()) >= 20 then raise exception 'TOO_SOON:60'; end if;
  insert into public.friend_letters (group_id, sender, recipient, body, open_at) values (g, auth.uid(), p_to, trim(p_body), p_open_at) returning id into v;
  return v;
end $$;

create function public.friend_letters_list() returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return json_build_object(
    'now', now(),
    'received', coalesce((select json_agg(x order by x.open_at desc) from (
        select l.id, l.sender, l.open_at, l.created_at, case when l.open_at <= now() then l.body end as body
          from public.friend_letters l where l.group_id = g and l.recipient = auth.uid()
           and not exists (select 1 from public.friend_blocks b where b.blocker = auth.uid() and b.blocked = l.sender)
         order by l.open_at desc limit 100) x), '[]'::json),
    'sent', coalesce((select json_agg(y order by y.open_at desc) from (
        select l.id, l.recipient, l.open_at, l.created_at, l.body
          from public.friend_letters l where l.group_id = g and l.sender = auth.uid()
         order by l.open_at desc limit 100) y), '[]'::json));
end $$;

create function public.friend_letter_delete(p_id bigint) returns void
language sql security definer set search_path = '' as $$
  delete from public.friend_letters where id = p_id and sender = auth.uid();
$$;

-- الإشعارات: الرسائل الخاصة الجديدة + الرسائل المستقبلية التي حان موعدها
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

-- عند الحذف بعد 30 يوماً من الخروج: يشمل الرسوم والرسائل المستقبلية
create or replace function public.friend_purge(p_group uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare gone uuid[];
begin
  select array_agg(user_id) into gone from public.friend_members where group_id = p_group and left_at < now() - interval '30 days';
  if gone is null then return; end if;
  delete from public.friend_msgs where group_id = p_group and (sender = any (gone) or recipient = any (gone));
  delete from public.friend_drawings where group_id = p_group and (sender = any (gone) or recipient = any (gone));
  delete from public.friend_letters where group_id = p_group and (sender = any (gone) or recipient = any (gone));
  delete from public.friend_memories where group_id = p_group and (saved_by = any (gone) or author = any (gone));
  delete from public.friend_upsets where group_id = p_group and (user_id = any (gone) or target = any (gone));
  delete from public.friend_members where group_id = p_group and user_id = any (gone);
end $$;

revoke execute on function public.send_friend_gift(uuid, text), public.friend_drawings_left(), public.send_friend_drawing(uuid, text),
  public.friend_drawing_get(bigint), public.send_friend_letter(uuid, text, timestamptz), public.friend_letters_list(),
  public.friend_letter_delete(bigint), public.friend_take_pings() from public, anon;
grant execute on function public.send_friend_gift(uuid, text), public.friend_drawings_left(), public.send_friend_drawing(uuid, text),
  public.friend_drawing_get(bigint), public.send_friend_letter(uuid, text, timestamptz), public.friend_letters_list(),
  public.friend_letter_delete(bigint), public.friend_take_pings() to authenticated;
revoke execute on function public.friend_purge(uuid) from public, anon, authenticated;

commit;
