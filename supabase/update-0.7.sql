-- Duvy: تحديث 0.7 (عم يكتب، ساعات الحديث، الإشعارات والتطبيق مسكر). يُشغّل مرة واحدة
begin;

-- ===== عم يكتب =====
alter table public.presence add column typing_at timestamptz;

create function public.set_typing(p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid()) then raise exception 'AUTH'; end if;
  insert into public.presence (user_id, seen_at, typing_at) values (auth.uid(), now(), case when p_on then now() end)
    on conflict (user_id) do update set typing_at = excluded.typing_at;
end $$;

create function public.partner_typing() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.presence p
    join public.couples c on c.active and auth.uid() in (c.a, c.b)
      and p.user_id = case when c.a = auth.uid() then c.b else c.a end
    where p.typing_at > now() - interval '6 seconds');
$$;

create or replace function public.my_couple() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('id', c.id, 'since', coalesce((c.anniversary + time '12:00')::timestamptz, c.created_at),
    'partner_name', p.name, 'partner_gender', p.gender)
  from public.couples c
  join public.profiles p on p.id = case when c.a = auth.uid() then c.b else c.a end
  where c.active and auth.uid() in (c.a, c.b) limit 1;
$$;

-- ساعات الحديث تقديرية: كل فترة 5 دقائق فيها رسالة
create or replace function public.couple_stats() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'messages', count(*) filter (where not m.deleted),
    'words', coalesce(sum((select count(*) from regexp_matches(m.body, '[^[:space:]]+', 'g'))), 0),
    'emojis', coalesce(sum((select count(*) from regexp_matches(m.body, U&'[\+01F300-\+01FAFF\2600-\27BF]', 'g'))), 0),
    'hours', round(count(distinct floor(extract(epoch from m.created_at) / 300)) * 5 / 60.0))
  from public.messages m
  join public.couples c on c.id = m.couple_id
  where c.active and auth.uid() in (c.a, c.b);
$$;

-- ===== نسخة مصغرة من الرسمة ليعرضها الموبايل والتطبيق مسكر =====
alter table public.drawings add column preview text check (char_length(preview) <= 400000);

drop function public.send_drawing(text);
create function public.send_drawing(p_path text, p_preview text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id();
begin
  if cid is null then raise exception 'AUTH'; end if;
  perform pg_advisory_xact_lock(7424);
  if public.drawings_left() = 0 then raise exception 'DRAW_LIMIT'; end if;
  insert into public.drawings (couple_id, sender, path, preview) values (cid, auth.uid(), p_path, p_preview);
  -- لا نحتفظ إلا بآخر نسخة مصغرة
  update public.drawings set preview = null
    where couple_id = cid and sender = auth.uid() and id < (select max(id) from public.drawings where couple_id = cid and sender = auth.uid());
end $$;

-- ===== مفتاح الجهاز: يسمح للإشعارات بالسؤال عن الجديد فقط =====
create table public.device_keys (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  key_hash bytea not null unique
);
alter table public.device_keys enable row level security;
revoke all on public.device_keys from anon, authenticated;

create function public.register_device() returns text
language plpgsql security definer set search_path = '' as $$
declare k text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if not exists (select 1 from public.profiles where id = auth.uid()) then raise exception 'AUTH'; end if;
  insert into public.device_keys values (auth.uid(), sha256(convert_to(k, 'UTF8')))
    on conflict (user_id) do update set key_hash = excluded.key_hash;
  return k;
end $$;

create function public.unregister_device() returns void
language sql security definer set search_path = '' as $$
  delete from public.device_keys where user_id = auth.uid();
$$;

create function public.device_user(p_key text) returns uuid
language sql stable security definer set search_path = '' as $$
  select user_id from public.device_keys where key_hash = sha256(convert_to(p_key, 'UTF8'));
$$;

-- أرقام وحالات فقط، بدون أي نص من الرسائل
create function public.device_poll(p_key text) returns json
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
    'mood', ph);
end $$;

create function public.device_drawing(p_key text, p_id bigint) returns text
language sql stable security definer set search_path = '' as $$
  select d.preview from public.drawings d
  join public.couples c on c.id = d.couple_id and c.active
  where d.id = p_id and public.device_user(p_key) in (c.a, c.b) and d.sender <> public.device_user(p_key);
$$;

create function public.device_seen_drawing(p_key text, p_id bigint) returns void
language sql security definer set search_path = '' as $$
  update public.drawings d set seen_at = now() from public.couples c
  where c.id = d.couple_id and c.active and d.id = p_id
    and public.device_user(p_key) in (c.a, c.b) and d.sender <> public.device_user(p_key);
$$;

revoke execute on function public.set_typing(boolean), public.partner_typing(), public.send_drawing(text, text),
  public.register_device(), public.unregister_device(), public.device_user(text), public.device_poll(text),
  public.device_drawing(text, bigint), public.device_seen_drawing(text, bigint) from public, anon, authenticated;
grant execute on function public.set_typing(boolean), public.partner_typing(), public.send_drawing(text, text),
  public.register_device(), public.unregister_device() to authenticated;
-- خدمة الإشعارات لا تحمل جلسة دخول، تثبت هويتها بمفتاح الجهاز العشوائي
grant execute on function public.device_poll(text), public.device_drawing(text, bigint),
  public.device_seen_drawing(text, bigint) to anon, authenticated;

commit;
