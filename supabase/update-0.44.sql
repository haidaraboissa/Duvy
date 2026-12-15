-- 0.44: هدايا متحركة (fx_*) + درجات ألوان مميزة (night / sunset / mint)
-- آمن قبل وبعد update-0.37: الدالة gift_blocked تتصرف حسب وجود has_plus.
create or replace function public.gift_blocked(p_kind text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  if p_kind in ('crown', 'gem') then
    if to_regprocedure('public.has_plus(uuid)') is null then return true; end if;
    return not public.has_plus(auth.uid());
  end if;
  if left(p_kind, 3) = 'fx_' then
    if to_regprocedure('public.plus_locked()') is null then return false; end if;
    return public.plus_locked();
  end if;
  return false;
end $$;
revoke execute on function public.gift_blocked(text) from public, anon;
grant execute on function public.gift_blocked(text) to authenticated;

create or replace function public.send_gift(p_kind text) returns void
language plpgsql security definer set search_path = '' as $$
declare other uuid; cid uuid;
begin
  select id, case when a = auth.uid() then b else a end into cid, other
    from public.couples where active and auth.uid() in (a, b);
  if other is null then raise exception 'AUTH'; end if;
  if left(p_kind, 2) = 'f_' and not exists (select 1 from public.garden_harvests
      where couple_id = cid and flower = substr(p_kind, 3)) then raise exception 'GIFT_LOCKED'; end if;
  if public.gift_blocked(p_kind) then raise exception 'GIFT_PAID'; end if;
  if p_kind in ('moon', 'star', 'lock', 'key', 'miss', 'bear', 'ring', 'sun') then
    update public.couple_points set points = points - public.vip_price()
      where couple_id = cid and points >= public.vip_price();
    if not found then raise exception 'GIFT_POINTS'; end if;
  end if;
  update public.gifts set featured = false where recipient = other;
  insert into public.gifts (sender, recipient, kind, featured) values (auth.uid(), other, p_kind, true);
end $$;

create or replace function public.send_friend_gift(p_to uuid, p_kind text) returns bigint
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
  if public.gift_blocked(p_kind) then raise exception 'GIFT_PAID'; end if;
  if p_kind in ('moon', 'star', 'lock', 'key', 'miss', 'bear', 'ring', 'sun') then
    update public.couple_points set points = points - public.vip_price()
      where couple_id = cid and points >= public.vip_price();
    if not found then raise exception 'GIFT_POINTS'; end if;
  elsif p_kind not in ('heart','kiss','rose','letter','bouquet','love') and left(p_kind, 2) <> 'f_' and left(p_kind, 3) <> 'fx_' then
    raise exception 'BODY';
  end if;
  insert into public.friend_msgs (group_id, sender, recipient, kind, body) values (g, auth.uid(), p_to, 'gift', p_kind) returning id into v;
  return v;
end $$;

-- درجات ألوان جديدة
alter table public.profiles drop constraint if exists profiles_tone_check;
alter table public.profiles add constraint profiles_tone_check
  check (tone in ('pink','blue','classic','night','sunset','mint'));
