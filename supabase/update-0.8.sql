-- Duvy: تحديث 0.8 (لامست قلبي، رسالة بالمستقبل، الذكريات). يُشغّل مرة واحدة
begin;

-- ===== لامست قلبي: مرة كل 30 ثانية =====
create table public.touches (
  id bigint generated always as identity primary key,
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender uuid not null references public.profiles(id) on delete cascade,
  seen_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.touches (couple_id, id);

create function public.send_touch() returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id();
begin
  if cid is null then raise exception 'AUTH'; end if;
  perform pg_advisory_xact_lock(7425);
  if exists (select 1 from public.touches where couple_id = cid and sender = auth.uid()
             and created_at > now() - interval '30 seconds') then raise exception 'TOUCH_SOON'; end if;
  insert into public.touches (couple_id, sender) values (cid, auth.uid());
end $$;

create function public.see_touches() returns void
language sql security definer set search_path = '' as $$
  update public.touches set seen_at = now()
  where seen_at is null and sender <> auth.uid() and couple_id = public.my_couple_id();
$$;

alter table public.touches enable row level security;
create policy read_touches on public.touches for select to authenticated using (public.is_member(couple_id::text));
revoke all on public.touches from anon, authenticated;
grant select on public.touches to authenticated;

-- ===== رسالة بالمستقبل: الشريك لا يراها قبل موعدها =====
create table public.future_letters (
  id bigint generated always as identity primary key,
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender uuid not null references public.profiles(id) on delete cascade,
  body text check (char_length(body) between 1 and 4000),
  media_path text unique,
  open_at timestamptz not null,
  seen_at timestamptz,
  created_at timestamptz not null default now(),
  check ((body is null) <> (media_path is null)),
  check (media_path is null or media_path like couple_id::text || '/letter-%')
);
create index on public.future_letters (couple_id, open_at);

create function public.check_letter() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.open_at <= now() or new.open_at > now() + interval '20 years' then raise exception 'LETTER_TIME'; end if;
  return new;
end $$;
create trigger letter_time before insert on public.future_letters
  for each row execute function public.check_letter();

create function public.see_letters() returns void
language sql security definer set search_path = '' as $$
  update public.future_letters set seen_at = now()
  where seen_at is null and open_at <= now() and sender <> auth.uid() and couple_id = public.my_couple_id();
$$;

alter table public.future_letters enable row level security;
create policy read_letters on public.future_letters for select to authenticated
  using (public.is_member(couple_id::text) and (sender = (select auth.uid()) or open_at <= now()));
create policy add_letters on public.future_letters for insert to authenticated
  with check (sender = (select auth.uid()) and public.is_member(couple_id::text));
-- صاحب الرسالة وحده يلغيها، وقبل وصولها فقط
create policy remove_letters on public.future_letters for delete to authenticated
  using (sender = (select auth.uid()) and open_at > now() and public.is_member(couple_id::text));
revoke all on public.future_letters from anon, authenticated;
grant select, delete on public.future_letters to authenticated;
grant insert (couple_id, sender, body, media_path, open_at) on public.future_letters to authenticated;

-- التسجيل الصوتي المخبأ لا يقرؤه الشريك قبل الموعد
create policy letter_voice on storage.objects as restrictive for select to authenticated
  using (bucket_id <> 'media' or split_part(name, '/', 2) not like 'letter-%'
    or owner_id = (select auth.uid())::text
    or exists (select 1 from public.future_letters l where l.media_path = name and l.open_at <= now()));

-- ===== الذكريات =====
create table public.memories (
  couple_id uuid not null references public.couples(id) on delete cascade,
  message_id bigint not null,
  added_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (couple_id, message_id),
  foreign key (couple_id, message_id) references public.messages (couple_id, id) on delete cascade
);
alter table public.memories enable row level security;
revoke all on public.memories from anon, authenticated;

create function public.add_memories(p_ids bigint[]) returns void
language sql security definer set search_path = '' as $$
  insert into public.memories (couple_id, message_id, added_by)
  select couple_id, id, auth.uid() from public.messages
  where id = any(p_ids) and couple_id = public.my_couple_id() and not deleted
  on conflict do nothing;
$$;

create function public.remove_memory(p_id bigint) returns void
language sql security definer set search_path = '' as $$
  delete from public.memories where message_id = p_id and couple_id = public.my_couple_id();
$$;

-- الرسالة المحذوفة للجميع تخرج من الذكريات
create function public.forget_deleted() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.memories where couple_id = new.couple_id and message_id = new.id;
  return new;
end $$;
create trigger messages_forget after update of deleted on public.messages
  for each row when (new.deleted) execute function public.forget_deleted();

-- 30 ذكرى في كل مرة، الأحدث أولاً. المحذوف "عندي" لا يظهر لي
create function public.memories_timeline(p_before timestamptz default null) returns json
language sql stable security definer set search_path = '' as $$
  with c as (select * from public.couples where id = public.my_couple_id()),
  items as (
    select case when s.message_id is null then 'photo' else 'saved' end as type,
      m.id, m.created_at as at, m.sender, m.kind, m.body, m.media_path, null::text as gift
    from c
    join public.messages m on m.couple_id = c.id
    left join public.memories s on s.couple_id = m.couple_id and s.message_id = m.id
    where not m.deleted and not (auth.uid() = any(m.hidden_by))
      and (s.message_id is not null or m.kind = 'image')
    union all
    select 'gift', g.id, g.created_at, g.sender, null, null, null, g.kind
    from c
    join public.gifts g on (g.sender = c.a and g.recipient = c.b) or (g.sender = c.b and g.recipient = c.a)
  )
  select coalesce(json_agg(row_to_json(x) order by x.at desc), '[]'::json) from (
    select * from items where p_before is null or at < p_before order by at desc limit 30
  ) x;
$$;

-- ===== الإشعارات: لمسة القلب ووصول رسالة المستقبل =====
create or replace function public.device_poll(p_key text) returns json
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := public.device_user(p_key); c public.couples; other uuid; ph text; cy public.cycles; day int;
begin
  if me is null then return json_build_object('revoked', true); end if;
  select * into c from public.couples where active and me in (a, b) limit 1;
  if not found then return json_build_object('paired', false); end if;
  other := case when c.a = me then c.b else c.a end;
  -- مرحلة المزاج فقط إذا وافقت صاحبتها على المشاركة
  select * into cy from public.cycles where user_id = other and share;
  if found then
    day := current_date - cy.last_start + 1;
    if day between 1 and cy.cycle_len then
      ph := case when day <= cy.period_len then 'rest' when day > cy.cycle_len - 5 then 'soft'
        when day between cy.cycle_len - 16 and cy.cycle_len - 13 then 'glow'
        when day < cy.cycle_len - 14 then 'up' else 'calm' end;
    end if;
  end if;
  return json_build_object(
    'paired', true,
    'name', (select name from public.profiles where id = other),
    'message', (select coalesce(max(id), 0) from public.messages where couple_id = c.id and sender = other
      and not deleted and not coalesce(body like '📍 https://maps.google.com/%', false)),
    'location', (select coalesce(max(id), 0) from public.messages where couple_id = c.id and sender = other
      and not deleted and body like '📍 https://maps.google.com/%'),
    'gift', (select coalesce(max(id), 0) from public.gifts where recipient = me and sender = other),
    'featured', (select kind from public.gifts where recipient = me and featured limit 1),
    'nudge', (select json_build_object('id', id, 'style', style) from public.nudges
      where couple_id = c.id and sender = other and seen_at is null order by id desc limit 1),
    'drawing', (select max(id) from public.drawings where couple_id = c.id and sender = other and seen_at is null and preview is not null),
    'upset', (select since from public.upsets where couple_id = c.id and user_id = other),
    'play', (select coalesce(max(id), 0) from public.plays where couple_id = c.id and sender = other and status = 'pending'),
    'touch', (select coalesce(max(id), 0) from public.touches where couple_id = c.id and sender = other),
    'letter', (select coalesce(floor(extract(epoch from max(open_at))), 0)::bigint from public.future_letters
      where couple_id = c.id and sender = other and open_at <= now()),
    'mood', ph);
end $$;

revoke execute on function public.send_touch(), public.see_touches(), public.check_letter(), public.see_letters(),
  public.add_memories(bigint[]), public.remove_memory(bigint), public.forget_deleted(),
  public.memories_timeline(timestamptz) from public, anon, authenticated;
grant execute on function public.send_touch(), public.see_touches(), public.see_letters(),
  public.add_memories(bigint[]), public.remove_memory(bigint), public.memories_timeline(timestamptz) to authenticated;

commit;
