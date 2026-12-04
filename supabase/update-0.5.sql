-- Duvy: تحديث 0.5 (مزعوج منك، الهدايا، الرسمة، الراديو والأغاني). يُشغّل مرة واحدة
begin;

create function public.my_couple_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.couples where active and auth.uid() in (a, b) limit 1;
$$;

-- ===== مزعوج منك =====
create table public.upsets (
  couple_id uuid primary key references public.couples(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  since timestamptz not null default now()
);

create function public.set_upset(p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id();
begin
  if cid is null then raise exception 'AUTH'; end if;
  if p_on then
    insert into public.upsets (couple_id, user_id) values (cid, auth.uid()) on conflict (couple_id) do nothing;
  else
    -- من وضع الحالة وحده يلغيها
    delete from public.upsets where couple_id = cid and user_id = auth.uid();
  end if;
end $$;

-- الحدود على الطرفين أثناء الحالة
create function public.limit_when_upset() returns trigger
language plpgsql security definer set search_path = '' as $$
declare started timestamptz; span interval; allowed int; used int;
begin
  select since into started from public.upsets where couple_id = new.couple_id;
  if started is null then return new; end if;
  perform pg_advisory_xact_lock(7423);
  if new.kind = 'text' then span := interval '1 hour'; allowed := 2;
  elsif new.kind = 'image' then span := interval '1 hour'; allowed := 1;
  else span := interval '1 day'; allowed := 1;
  end if;
  select count(*) into used from public.messages
    where couple_id = new.couple_id and sender = new.sender and kind = new.kind
      and created_at >= greatest(started, now() - span);
  if used >= allowed then raise exception 'UPSET_LIMIT'; end if;
  return new;
end $$;
create trigger messages_upset_limit before insert on public.messages
  for each row execute function public.limit_when_upset();

-- ===== الهدايا (بالتجربة بدون دفع) =====
create table public.gifts (
  id bigint generated always as identity primary key,
  sender uuid references public.profiles(id) on delete set null,
  recipient uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (char_length(kind) between 1 and 40),
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create function public.send_gift(p_kind text) returns void
language plpgsql security definer set search_path = '' as $$
declare other uuid;
begin
  select case when a = auth.uid() then b else a end into other
    from public.couples where active and auth.uid() in (a, b);
  if other is null then raise exception 'AUTH'; end if;
  update public.gifts set featured = false where recipient = other;
  insert into public.gifts (sender, recipient, kind, featured) values (auth.uid(), other, p_kind, true);
end $$;

create function public.feature_gift(p_id bigint) returns void
language sql security definer set search_path = '' as $$
  update public.gifts set featured = (id = p_id) where recipient = auth.uid()
    and exists (select 1 from public.gifts where id = p_id and recipient = auth.uid());
$$;

-- ===== الرسمة: مرتين كل 24 ساعة =====
create table public.drawings (
  id bigint generated always as identity primary key,
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender uuid not null references public.profiles(id) on delete cascade,
  path text not null,
  seen_at timestamptz,
  created_at timestamptz not null default now(),
  check (path like couple_id::text || '/%')
);

create function public.drawings_left() returns int
language sql stable security definer set search_path = '' as $$
  select greatest(0, 2 - count(*))::int from public.drawings
  where sender = auth.uid() and created_at > now() - interval '24 hours';
$$;

create function public.send_drawing(p_path text) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id();
begin
  if cid is null then raise exception 'AUTH'; end if;
  perform pg_advisory_xact_lock(7424);
  if public.drawings_left() = 0 then raise exception 'DRAW_LIMIT'; end if;
  insert into public.drawings (couple_id, sender, path) values (cid, auth.uid(), p_path);
end $$;

create function public.see_drawing(p_id bigint) returns void
language sql security definer set search_path = '' as $$
  update public.drawings set seen_at = now()
  where id = p_id and sender <> auth.uid() and public.is_member(couple_id::text);
$$;

-- ===== الراديو والأغاني: طلب ثم موافقة =====
create table public.plays (
  id bigint generated always as identity primary key,
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('radio','song')),
  title text not null check (char_length(title) between 1 and 120),
  url text not null check (char_length(url) <= 500),
  status text not null default 'pending' check (status in ('pending','accepted','declined','stopped')),
  answered_at timestamptz,
  created_at timestamptz not null default now(),
  check ((kind = 'radio' and url like 'https://%') or (kind = 'song' and url ~ '^[A-Za-z0-9_-]{11}$'))
);

create function public.ask_play(p_kind text, p_title text, p_url text) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id();
begin
  if cid is null then raise exception 'AUTH'; end if;
  update public.plays set status = 'stopped' where couple_id = cid and status in ('pending','accepted');
  insert into public.plays (couple_id, sender, kind, title, url) values (cid, auth.uid(), p_kind, p_title, p_url);
end $$;

create function public.answer_play(p_id bigint, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.plays set status = p_status, answered_at = now()
  where id = p_id and couple_id = public.my_couple_id()
    and ((p_status in ('accepted','declined') and status = 'pending' and sender <> auth.uid())
      or (p_status = 'stopped' and status in ('pending','accepted')));
end $$;

-- ===== ذكريات "مزعوج منك": نفس الذكرى للطرفين، وتتغير كل 12 ساعة =====
create function public.upset_memory() returns json
language plpgsql stable security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id(); u public.upsets; slot bigint; kinds text[] := '{}'; pick text;
        hearts constant text := U&'[\2764\+01F602\+01F923\+01F60D\+01F970\+01F618\+01F495\+01F496\+01F497]';
        mid bigint; result json;
begin
  select * into u from public.upsets where couple_id = cid;
  if not found then return null; end if;
  -- موعدان يومياً: 07:00 و 19:00 بتوقيت UTC
  slot := floor((extract(epoch from now()) - 25200) / 43200);

  if exists (select 1 from public.messages where couple_id = cid and not deleted and hidden_by = '{}'
             and created_at < u.since and body ~ hearts) then kinds := array_append(kinds, 'chat'); end if;
  if exists (select 1 from public.messages where couple_id = cid and not deleted and hidden_by = '{}'
             and created_at < u.since and kind = 'image') then kinds := array_append(kinds, 'photo'); end if;
  if exists (select 1 from public.nudges where couple_id = cid and created_at < u.since) then kinds := array_append(kinds, 'nudges'); end if;
  if exists (select 1 from public.messages where couple_id = cid and created_at < u.since) then kinds := array_append(kinds, 'time'); end if;
  if exists (select 1 from public.plays where couple_id = cid and kind = 'song' and status in ('accepted','stopped')
             and answered_at is not null and created_at < u.since) then kinds := array_append(kinds, 'song'); end if;
  if cardinality(kinds) = 0 then return null; end if;
  pick := kinds[1 + (slot % cardinality(kinds))];

  if pick = 'chat' then
    select id into mid from public.messages where couple_id = cid and not deleted and hidden_by = '{}'
      and created_at < u.since and body ~ hearts order by md5(id::text || slot::text) limit 1;
    select json_build_object('type', 'chat', 'rows', json_agg(row_to_json(x) order by x.id)) into result from (
      (select id, sender, kind, body, created_at from public.messages
        where couple_id = cid and not deleted and hidden_by = '{}' and id <= mid order by id desc limit 5)
      union all
      (select id, sender, kind, body, created_at from public.messages
        where couple_id = cid and not deleted and hidden_by = '{}' and id > mid and created_at < u.since order by id limit 4)
    ) x;
  elsif pick = 'photo' then
    select json_build_object('type', 'photo', 'sender', sender, 'path', media_path, 'at', created_at) into result
      from public.messages where couple_id = cid and not deleted and hidden_by = '{}' and created_at < u.since
      and kind = 'image' order by md5(id::text || slot::text) limit 1;
  elsif pick = 'nudges' then
    select json_build_object('type', 'nudges', 'at', created_at::date, 'count', count(*)) into result
      from public.nudges where couple_id = cid and created_at < u.since
      group by created_at::date order by count(*) desc limit 1;
  elsif pick = 'time' then
    -- تقدير وقت الحديث: كل فترة 5 دقائق فيها رسالة
    select json_build_object('type', 'time', 'at', d, 'minutes', n * 5) into result from (
      select created_at::date as d, count(distinct floor(extract(epoch from created_at) / 300)) as n
      from public.messages where couple_id = cid and created_at < u.since group by 1 order by 2 desc limit 1) y;
  else
    select json_build_object('type', 'song', 'sender', sender, 'title', title, 'url', url, 'at', created_at) into result
      from public.plays where couple_id = cid and kind = 'song' and status in ('accepted','stopped')
      and answered_at is not null and created_at < u.since order by md5(id::text || slot::text) limit 1;
  end if;
  return result;
end $$;

alter table public.upsets enable row level security;
alter table public.gifts enable row level security;
alter table public.drawings enable row level security;
alter table public.plays enable row level security;
create policy read_upsets on public.upsets for select to authenticated using (public.is_member(couple_id::text));
-- الهدية ملك المستلم وتبقى له بعد فك الارتباط
create policy read_gifts on public.gifts for select to authenticated
  using (recipient = (select auth.uid()) or sender = (select auth.uid()));
create policy read_drawings on public.drawings for select to authenticated using (public.is_member(couple_id::text));
create policy read_plays on public.plays for select to authenticated using (public.is_member(couple_id::text));
revoke all on public.upsets, public.gifts, public.drawings, public.plays from anon, authenticated;
grant select on public.upsets, public.gifts, public.drawings, public.plays to authenticated;

revoke execute on function public.my_couple_id(), public.set_upset(boolean), public.limit_when_upset(),
  public.send_gift(text), public.feature_gift(bigint), public.drawings_left(), public.send_drawing(text),
  public.see_drawing(bigint), public.ask_play(text,text,text), public.answer_play(bigint,text), public.upset_memory()
  from public, anon;
grant execute on function public.set_upset(boolean), public.send_gift(text), public.feature_gift(bigint),
  public.drawings_left(), public.send_drawing(text), public.see_drawing(bigint), public.ask_play(text,text,text),
  public.answer_play(bigint,text), public.upset_memory() to authenticated;

commit;
