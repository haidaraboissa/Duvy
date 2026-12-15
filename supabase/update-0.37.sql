-- 0.37: Duvy+ (القفل مطفي). التشغيل لاحقاً بجعل paywall_on() ترجع true.
create table if not exists public.plus_grants (
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null check (plan in ('couple', 'group')),
  until timestamptz,
  primary key (user_id, plan)
);
alter table public.plus_grants enable row level security;
revoke all on public.plus_grants from anon, authenticated;

create function public.paywall_on() returns boolean
language sql immutable set search_path = '' as $$ select false; $$;

-- اشتراك couple يغطي الشريكين، واشتراك group يغطي أعضاء المجموعة الحاليين
create function public.has_plus(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.plus_grants g
      where g.plan = 'couple' and (g.until is null or g.until > now())
        and (g.user_id = p_user or exists (select 1 from public.couples c
              where c.active and p_user in (c.a, c.b) and g.user_id in (c.a, c.b))))
    or exists (select 1 from public.plus_grants g
      join public.friend_members m on m.user_id = g.user_id and m.left_at is null
      join public.friend_members me on me.group_id = m.group_id and me.user_id = p_user and me.left_at is null
      where g.plan = 'group' and (g.until is null or g.until > now()));
$$;

create function public.plus_locked() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.paywall_on() and auth.uid() is not null and not public.has_plus(auth.uid());
$$;

create function public.plus_info() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('on', public.paywall_on(), 'plus', public.has_plus(auth.uid()));
$$;

-- الموجود يبقى؛ المنع فقط عند اختيار مدفوع جديد
create function public.plus_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare bad boolean := false;
begin
  if not public.plus_locked() then return new; end if;
  if tg_table_name = 'pets' then
    if tg_op = 'UPDATE' then bad := new.kind not in ('cat', 'dog') and new.kind is distinct from old.kind;
    else bad := new.kind not in ('cat', 'dog') and not exists (select 1 from public.pets where couple_id = new.couple_id);
    end if;
  elsif tg_table_name = 'friend_picks' then
    bad := (new.kind = 'pet' and new.choice not in ('cat', 'dog'))
        or (new.kind = 'plant' and new.choice in ('orchid', 'iris', 'lily', 'carnation'));
  elsif tg_table_name = 'garden_plots' then
    bad := new.state = 'planted' and new.flower in ('orchid', 'iris', 'lily', 'carnation')
        and (tg_op = 'INSERT' or old.state is distinct from 'planted');
  elsif tg_table_name = 'profiles' then
    bad := (new.style in ('glass', 'neu', 'vibrant') and new.style is distinct from old.style)
        or (new.tone in ('night', 'sunset', 'mint') and new.tone is distinct from old.tone);
  elsif tg_table_name in ('future_letters', 'friend_letters') then
    if tg_table_name = 'future_letters' then
      bad := exists (select 1 from public.future_letters where sender = new.sender and open_at > now());
    else
      bad := exists (select 1 from public.friend_letters where sender = new.sender and open_at > now());
    end if;
  end if;
  if bad then raise exception 'PLUS_ONLY'; end if;
  return new;
end $$;
create trigger plus_guard before insert or update on public.pets for each row execute function public.plus_guard();
create trigger plus_guard before insert on public.friend_picks for each row execute function public.plus_guard();
create trigger plus_guard before insert or update on public.garden_plots for each row execute function public.plus_guard();
create trigger plus_guard before update on public.profiles for each row execute function public.plus_guard();
create trigger plus_guard before insert on public.future_letters for each row execute function public.plus_guard();
create trigger plus_guard before insert on public.friend_letters for each row execute function public.plus_guard();

-- الرسم: القفل مطفي = الحدود كما هي (2 للحبيبين، 10 للأصدقاء). شغال = 2 مجاني و10 مع Duvy+
create or replace function public.drawings_left() returns int
language sql stable security definer set search_path = '' as $$
  select greatest(0, (case when public.paywall_on() and public.has_plus(auth.uid()) then 10 else 2 end) - count(*))::int
  from public.drawings where sender = auth.uid() and created_at > now() - interval '24 hours';
$$;
create or replace function public.friend_drawings_left() returns int
language sql stable security definer set search_path = '' as $$
  select greatest(0, (case when public.plus_locked() then 2 else 10 end) - count(*))::int
  from public.friend_drawings where sender = auth.uid() and created_at > now() - interval '1 day';
$$;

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
  elsif p_kind not in ('heart','kiss','rose','letter','bouquet','love','crown','gem') and left(p_kind, 2) <> 'f_' and left(p_kind, 3) <> 'fx_' then
    raise exception 'BODY';
  end if;
  insert into public.friend_msgs (group_id, sender, recipient, kind, body) values (g, auth.uid(), p_to, 'gift', p_kind) returning id into v;
  return v;
end $$;

revoke execute on function public.paywall_on(), public.has_plus(uuid), public.plus_locked(), public.plus_guard() from public, anon, authenticated;
revoke execute on function public.plus_info() from public, anon;
grant execute on function public.plus_info() to authenticated;
