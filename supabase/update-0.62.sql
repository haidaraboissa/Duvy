-- 0.62: love jar v2. Every note is sealed when written and opens for BOTH after a delay
-- (Duvy+: 7 days, free: 15 days). Fixes jar_state (infinity cast bug in 0.61).
drop function if exists public.jar_state(), public.jar_open(), public.jar_read();
drop table if exists public.jar_opens;
delete from public.jar_notes;  -- 0.61 test notes only (feature never worked on devices)
alter table public.jar_notes add column open_at timestamptz not null default now();
alter table public.jar_notes drop column opened_at;
create table public.jar_reads (
  note_id bigint not null references public.jar_notes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (note_id, user_id)
);
alter table public.jar_reads enable row level security;
revoke all on public.jar_reads from anon, authenticated;

create or replace function public.jar_add(p_body text) returns void
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); perk boolean; w interval; lastw timestamptz;
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  if char_length(trim(coalesce(p_body,''))) = 0 then raise exception 'BODY'; end if;
  perform pg_advisory_xact_lock(hashtext('jar' || me::text));
  perk := public.jar_perk(me);
  w := case when perk then interval '1 day' else interval '3 days' end;
  select max(created_at) into lastw from jar_notes where couple_id = cid and sender = me;
  if lastw is not null and lastw + w > now() then raise exception 'TOO_SOON'; end if;
  insert into jar_notes (couple_id, sender, body, open_at)
  values (cid, me, left(trim(p_body), 300), now() + case when perk then interval '7 days' else interval '15 days' end);
end $$;

-- notes I have not read yet (sealed until open_at), plus my write cooldown
create function public.jar_state() returns json
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); perk boolean; w interval; lastw timestamptz; ww int := 0; inside json;
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  perk := public.jar_perk(me);
  w := case when perk then interval '1 day' else interval '3 days' end;
  select max(created_at) into lastw from jar_notes where couple_id = cid and sender = me;
  if lastw is not null then ww := greatest(0, ceil(extract(epoch from (lastw + w - now())))::int); end if;
  select coalesce(json_agg(json_build_object('id', n.id, 'mine', n.sender = me,
           'wait', greatest(0, ceil(extract(epoch from (n.open_at - now())))::int)) order by n.id), '[]'::json) into inside
    from (select * from jar_notes x where x.couple_id = cid
            and not exists (select 1 from jar_reads r where r.note_id = x.id and r.user_id = me)
          order by x.id desc limit 40) n;
  return json_build_object('notes', inside, 'write_wait', ww, 'perk', perk,
                           'days', case when perk then 7 else 15 end);
end $$;

-- read one sealed note once its time has come
create function public.jar_read_note(p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); n jar_notes;
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  select * into n from jar_notes where id = p_id and couple_id = cid;
  if not found then raise exception 'AUTH'; end if;
  if n.open_at > now() then raise exception 'TOO_SOON'; end if;
  insert into jar_reads (note_id, user_id) values (p_id, me) on conflict do nothing;
  return json_build_object('id', n.id, 'body', n.body, 'at', n.created_at, 'mine', n.sender = me,
    'both', (select count(distinct user_id) from jar_reads where note_id = n.id) >= 2);
end $$;

-- notes I already opened
create function public.jar_history() returns json
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid();
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  return (select coalesce(json_agg(json_build_object('id', x.id, 'body', x.body, 'at', x.created_at, 'mine', x.sender = me) order by x.id desc), '[]'::json)
          from (select n.* from jar_notes n join jar_reads r on r.note_id = n.id and r.user_id = me
                 where n.couple_id = cid order by n.id desc limit 100) x);
end $$;

revoke execute on function public.jar_state(), public.jar_read_note(bigint), public.jar_history() from public, anon;
grant execute on function public.jar_state(), public.jar_read_note(bigint), public.jar_history() to authenticated;

-- pulse: add a jar token so the home jar updates when the partner adds a note
create or replace function public.couple_pulse() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); r jsonb;
begin
  if cid is null or me is null then return null; end if;
  select jsonb_build_object(
    'nudges',  (select coalesce(max(id),0)||':'||count(*) filter (where seen_at is null) from nudges where couple_id=cid),
    'touches', (select coalesce(max(id),0)||':'||count(*) filter (where seen_at is null) from touches where couple_id=cid),
    'letters', (select coalesce(max(id),0)||':'||count(*)||':'||count(*) filter (where seen_at is null)||':'||coalesce(max(open_at)::text,'') from future_letters where couple_id=cid),
    'plays',   (select coalesce(string_agg(id||status, ',' order by id desc),'') from (select id,status from plays where couple_id=cid order by id desc limit 3) p),
    'drawings',(select coalesce(max(id),0)||':'||count(*) filter (where seen_at is null) from drawings where couple_id=cid),
    'gifts',   (select coalesce(max(id),0)||':'||count(*)||':'||count(*) filter (where featured) from gifts where recipient=me),
    'upsets',  (select coalesce(user_id::text||since::text,'') from upsets where couple_id=cid),
    'occasions',(select coalesce(md5(string_agg(id||title||day::text||coalesce(remind_at::text,''), ',' order by id)),'') from occasions where couple_id=cid),
    'messages',(select coalesce(max(id),0) from messages where couple_id=cid and sender<>me),
    'reactions',(select count(*)||':'||coalesce(max(r.created_at)::text,'') from message_reactions r join messages m on m.id=r.message_id where m.couple_id=cid),
    'jar',     (select coalesce(max(id),0)||':'||count(*) from jar_notes where couple_id=cid)
  ) into r;
  return r;
end $$;
revoke execute on function public.couple_pulse() from public, anon;
grant execute on function public.couple_pulse() to authenticated;
