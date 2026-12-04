-- Duvy: تحديث 0.3 (الرد، الحذف، رمز رقمي، الإحصائيات، النكزات، المناسبات). يُشغّل مرة واحدة
begin;

alter table public.messages
  add column reply_to bigint,
  add column deleted boolean not null default false,
  add column hidden_by uuid[] not null default '{}',
  add constraint messages_couple_id_unique unique (couple_id, id),
  add constraint messages_reply_fk foreign key (couple_id, reply_to) references public.messages (couple_id, id);

-- الرسالة المحذوفة للجميع يُمسح محتواها
do $$
declare c record;
begin
  for c in select conname from pg_constraint
    where conrelid = 'public.messages'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%media_path%'
  loop execute format('alter table public.messages drop constraint %I', c.conname); end loop;
end $$;
alter table public.messages add constraint messages_content check (
  (deleted and body is null and media_path is null)
  or (not deleted and kind = 'text' and body is not null and media_path is null)
  or (not deleted and kind <> 'text' and media_path is not null and media_path like couple_id::text || '/%'));

grant insert (reply_to) on public.messages to authenticated;

create function public.delete_messages(p_ids bigint[], p_everyone boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_everyone then
    update public.messages set deleted = true, body = null, media_path = null
    where id = any(p_ids) and sender = auth.uid() and public.is_member(couple_id::text);
  else
    update public.messages set hidden_by = array_append(hidden_by, auth.uid())
    where id = any(p_ids) and public.is_member(couple_id::text) and not (auth.uid() = any(hidden_by));
  end if;
end $$;

create function public.couple_stats() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'messages', count(*),
    'words', coalesce(sum((select count(*) from regexp_matches(m.body, '[^[:space:]]+', 'g'))), 0),
    'emojis', coalesce(sum((select count(*) from regexp_matches(m.body, U&'[\+01F300-\+01FAFF\2600-\27BF]', 'g'))), 0))
  from public.messages m
  join public.couples c on c.id = m.couple_id
  where c.active and auth.uid() in (c.a, c.b) and not m.deleted;
$$;

-- رمز من 8 أرقام ليُكتب بأي لوحة مفاتيح
create or replace function public.create_code() returns text
language plpgsql security definer set search_path = '' as $$
declare v text;
begin
  if not exists (select 1 from public.profiles where id = auth.uid()) then raise exception 'AUTH'; end if;
  if public.my_couple() is not null then raise exception 'PAIRED'; end if;
  v := lpad((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint % 100000000)::text, 8, '0');
  delete from public.pair_codes where owner = auth.uid();
  insert into public.pair_codes values (v, auth.uid(), now() + interval '24 hours');
  return v;
end $$;

revoke execute on function public.delete_messages(bigint[], boolean), public.couple_stats() from public, anon;
grant execute on function public.delete_messages(bigint[], boolean), public.couple_stats() to authenticated;

create policy media_remove on storage.objects for delete to authenticated
  using (bucket_id = 'media' and owner_id = (select auth.uid())::text and public.is_member(split_part(name, '/', 1)));


-- النكزات
create table public.nudges (
  id bigint generated always as identity primary key,
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender uuid not null references public.profiles(id) on delete cascade,
  style text not null check (style in ('notify','alert')),
  reply_to bigint unique references public.nudges(id) on delete cascade,
  seen_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.nudges (couple_id, id);

-- نكزة كل ربع ساعة، والرد مرة واحدة على كل نكزة ولا يُحسب من الحد
create function public.send_nudge(p_style text, p_reply_to bigint default null) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid; last_at timestamptz;
begin
  select id into cid from public.couples where active and auth.uid() in (a, b);
  if cid is null then raise exception 'AUTH'; end if;
  perform pg_advisory_xact_lock(7422);
  if p_reply_to is null then
    select max(created_at) into last_at from public.nudges
      where couple_id = cid and sender = auth.uid() and reply_to is null;
    if last_at > now() - interval '15 minutes' then
      raise exception 'TOO_SOON:%', ceil(extract(epoch from (last_at + interval '15 minutes' - now())) / 60);
    end if;
  elsif not exists (select 1 from public.nudges
      where id = p_reply_to and couple_id = cid and sender <> auth.uid() and reply_to is null) then
    raise exception 'BAD_REPLY';
  end if;
  insert into public.nudges (couple_id, sender, style, reply_to) values (cid, auth.uid(), p_style, p_reply_to);
end $$;

create function public.see_nudges() returns void
language sql security definer set search_path = '' as $$
  update public.nudges set seen_at = now()
  where seen_at is null and sender <> auth.uid() and public.is_member(couple_id::text);
$$;

-- المناسبات
create table public.occasions (
  id bigint generated always as identity primary key,
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  day date not null,
  note text check (char_length(note) <= 300),
  created_at timestamptz not null default now()
);

alter table public.nudges enable row level security;
alter table public.occasions enable row level security;
create policy read_nudges on public.nudges for select to authenticated using (public.is_member(couple_id::text));
create policy read_occasions on public.occasions for select to authenticated using (public.is_member(couple_id::text));
create policy add_occasions on public.occasions for insert to authenticated with check (public.is_member(couple_id::text));
create policy remove_occasions on public.occasions for delete to authenticated using (public.is_member(couple_id::text));

revoke all on public.nudges, public.occasions from anon, authenticated;
grant select on public.nudges, public.occasions to authenticated;
grant insert (couple_id, title, day, note), delete on public.occasions to authenticated;
revoke execute on function public.send_nudge(text, bigint), public.see_nudges() from public, anon;
grant execute on function public.send_nudge(text, bigint), public.see_nudges() to authenticated;

commit;
