-- 0.34: الراديو والأغاني في وضع الأصدقاء (مجموعة أو خاص)
create table public.friend_plays (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  scope_to uuid references public.profiles(id) on delete cascade,   -- null = المجموعة كلها، غير ذلك = دردشة خاصة مع هذا الشخص
  sender uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('radio','song')),
  title text not null check (char_length(title) between 1 and 120),
  url text not null check (char_length(url) <= 500),
  live boolean not null default true,
  created_at timestamptz not null default now(),
  check ((kind = 'radio' and url like 'https://%') or (kind = 'song' and url ~ '^[A-Za-z0-9_-]{11}$'))
);
create index friend_plays_g on public.friend_plays (group_id, live, id);
alter table public.friend_plays enable row level security;

create table public.friend_play_votes (
  play_id bigint not null references public.friend_plays(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  ok boolean not null,
  primary key (play_id, user_id)
);
alter table public.friend_play_votes enable row level security;

create function public.friend_ask_play(p_to uuid, p_kind text, p_title text, p_url text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); v bigint;
begin
  if g is null then raise exception 'AUTH'; end if;
  if p_to is not null and (p_to = auth.uid() or not exists (select 1 from public.friend_members where group_id = g and user_id = p_to and left_at is null)) then
    raise exception 'AUTH'; end if;
  if p_to is not null and exists (select 1 from public.friend_blocks where (blocker = p_to and blocked = auth.uid()) or (blocker = auth.uid() and blocked = p_to)) then
    raise exception 'BLOCKED'; end if;
  perform pg_advisory_xact_lock(hashtext('fp' || auth.uid()::text));
  if (select count(*) from public.friend_plays where sender = auth.uid() and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'TOO_SOON:60'; end if;
  -- نحل محل المشغّل الحالي في نفس الغرفة
  update public.friend_plays set live = false
   where group_id = g and live and scope_to is not distinct from p_to
     and (p_to is null or sender in (auth.uid(), p_to));
  if p_to is not null then
    update public.friend_plays set live = false
     where group_id = g and live and scope_to = auth.uid() and sender = p_to;
  end if;
  insert into public.friend_plays (group_id, scope_to, sender, kind, title, url) values (g, p_to, auth.uid(), p_kind, left(p_title, 120), p_url) returning id into v;
  insert into public.friend_play_votes (play_id, user_id, ok) values (v, auth.uid(), true);
  return v;
end $$;

-- المشغّلات الحية التي تخصني: مع صوتي وصوت إجابتي
create function public.friend_plays_now() returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x order by x.id) from (
    select p.id, p.scope_to, p.sender, p.kind, p.title, p.url,
           (select v.ok from public.friend_play_votes v where v.play_id = p.id and v.user_id = auth.uid()) as vote
      from public.friend_plays p
     where p.group_id = g and p.live and p.created_at > now() - interval '6 hours'
       and (p.scope_to is null or p.scope_to = auth.uid() or p.sender = auth.uid())
       and not exists (select 1 from public.friend_blocks b
                        where (b.blocker = auth.uid() and b.blocked = p.sender) or (b.blocker = p.sender and b.blocked = auth.uid()))
     order by p.id desc limit 10) x), '[]'::json);
end $$;

create function public.friend_play_answer(p_id bigint, p_ok boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  if not exists (select 1 from public.friend_plays p where p.id = p_id and p.group_id = g and p.live
                  and (p.scope_to is null or p.scope_to = auth.uid() or p.sender = auth.uid())) then
    raise exception 'AUTH'; end if;
  insert into public.friend_play_votes (play_id, user_id, ok) values (p_id, auth.uid(), p_ok)
  on conflict (play_id, user_id) do update set ok = p_ok;
end $$;

-- من بدأ المشغّل ينهيه للجميع
create function public.friend_play_end(p_id bigint) returns void
language sql security definer set search_path = '' as $$
  update public.friend_plays set live = false where id = p_id and sender = auth.uid() and group_id = public.my_group_id();
$$;

revoke all on public.friend_plays, public.friend_play_votes from anon, authenticated;
revoke execute on function public.friend_ask_play(uuid, text, text, text), public.friend_plays_now(),
  public.friend_play_answer(bigint, boolean), public.friend_play_end(bigint) from public, anon;
grant execute on function public.friend_ask_play(uuid, text, text, text), public.friend_plays_now(),
  public.friend_play_answer(bigint, boolean), public.friend_play_end(bigint) to authenticated;
