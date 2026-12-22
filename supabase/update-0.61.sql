-- 0.61: love jar (couple mode).
-- Free: one note per 3 days, open the jar every 15 days. Duvy+: one note per day, open every 7 days.
create table public.jar_notes (
  id bigint generated always as identity primary key,
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now(),
  opened_at timestamptz
);
create index jar_notes_couple on public.jar_notes (couple_id, id);
create table public.jar_opens (
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  last_open timestamptz not null default now(),
  primary key (couple_id, user_id)
);
alter table public.jar_notes enable row level security;
alter table public.jar_opens enable row level security;
revoke all on public.jar_notes, public.jar_opens from anon, authenticated;

create function public.jar_perk(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select (not public.paywall_on()) or public.has_plus(p_user);
$$;

-- state: scrolls inside the jar (ids only), waiting-for-me count, cooldowns in seconds
create function public.jar_state() returns json
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); perk boolean; w interval; o interval;
        lastw timestamptz; lasto timestamptz; ww int; oo int; inside json; unread int;
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  perk := public.jar_perk(me);
  w := case when perk then interval '1 day' else interval '3 days' end;
  o := case when perk then interval '7 days' else interval '15 days' end;
  select max(created_at) into lastw from jar_notes where couple_id = cid and sender = me;
  select last_open into lasto from jar_opens where couple_id = cid and user_id = me;
  ww := greatest(0, ceil(extract(epoch from (coalesce(lastw, '-infinity') + w - now())))::int);
  oo := greatest(0, ceil(extract(epoch from (coalesce(lasto, '-infinity') + o - now())))::int);
  select coalesce(json_agg(id order by id), '[]'::json) into inside from (
    select id from jar_notes where couple_id = cid and opened_at is null order by id desc limit 24) x;
  select count(*) into unread from jar_notes where couple_id = cid and sender <> me and opened_at is null;
  return json_build_object('inside', inside, 'unread', unread, 'write_wait', ww, 'open_wait', oo, 'perk', perk);
end $$;

create function public.jar_add(p_body text) returns void
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); w interval; lastw timestamptz;
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  if char_length(trim(coalesce(p_body,''))) = 0 then raise exception 'BODY'; end if;
  perform pg_advisory_xact_lock(hashtext('jar' || me::text));
  w := case when public.jar_perk(me) then interval '1 day' else interval '3 days' end;
  select max(created_at) into lastw from jar_notes where couple_id = cid and sender = me;
  if lastw is not null and lastw + w > now() then raise exception 'TOO_SOON'; end if;
  insert into jar_notes (couple_id, sender, body) values (cid, me, left(trim(p_body), 300));
end $$;

-- open the jar: take out the partner's unopened notes (cooldown only spent if something came out)
create function public.jar_open() returns json
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); o interval; lasto timestamptz; r json;
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  perform pg_advisory_xact_lock(hashtext('jaro' || me::text));
  o := case when public.jar_perk(me) then interval '7 days' else interval '15 days' end;
  select last_open into lasto from jar_opens where couple_id = cid and user_id = me;
  if lasto is not null and lasto + o > now() then raise exception 'TOO_SOON'; end if;
  with t as (update jar_notes set opened_at = now()
               where couple_id = cid and sender <> me and opened_at is null returning id, body, created_at)
  select coalesce(json_agg(json_build_object('id', id, 'body', body, 'at', created_at) order by id), '[]'::json) into r from t;
  if json_array_length(r) > 0 then
    insert into jar_opens (couple_id, user_id, last_open) values (cid, me, now())
    on conflict (couple_id, user_id) do update set last_open = now();
  end if;
  return r;
end $$;

-- notes from my partner that I already opened
create function public.jar_read() returns json
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid();
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  return (select coalesce(json_agg(json_build_object('id', id, 'body', body, 'at', created_at) order by id desc), '[]'::json)
          from (select id, body, created_at from jar_notes
                 where couple_id = cid and sender <> me and opened_at is not null order by id desc limit 100) x);
end $$;

revoke execute on function public.jar_perk(uuid) from public, anon, authenticated;
revoke execute on function public.jar_state(), public.jar_add(text), public.jar_open(), public.jar_read() from public, anon;
grant execute on function public.jar_state(), public.jar_add(text), public.jar_open(), public.jar_read() to authenticated;
