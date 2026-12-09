-- Duvy: تحديث 0.24 (الوسائط تُحفظ على الأجهزة، والسيرفر ينقلها فقط، ومؤشر الرسائل الجديدة). يُشغّل مرة واحدة
begin;

-- نوع جديد: ملف
alter table public.messages drop constraint messages_kind_check;
alter table public.messages add constraint messages_kind_check check (kind in ('text','image','video','audio','file'));

-- وسائط تنتقل عبر السيرفر ثم تُحذف منه بعد أن يستلمها الشريك
alter table public.messages add column media_local boolean not null default false;
alter table public.messages add column media_taken_at timestamptz;
grant insert (media_local) on public.messages to authenticated;

create function public.media_ack(p_id bigint) returns void
language sql security definer set search_path = '' as $$
  update public.messages set media_taken_at = now()
  where id = p_id and media_local and media_taken_at is null and sender <> auth.uid()
    and public.is_member(couple_id::text);
$$;

-- رسائل المستقبل: صورة أو فيديو أو ملف بجانب الصوت
alter table public.future_letters add column kind text not null default 'audio' check (kind in ('audio','image','video','file'));
alter table public.future_letters add column file_name text check (char_length(file_name) <= 200);
alter table public.future_letters add column media_local boolean not null default false;
alter table public.future_letters add column media_taken_at timestamptz;
grant insert (kind, file_name, media_local) on public.future_letters to authenticated;

create function public.letter_ack(p_id bigint) returns void
language sql security definer set search_path = '' as $$
  update public.future_letters set media_taken_at = now()
  where id = p_id and media_local and media_taken_at is null and sender <> auth.uid()
    and open_at <= now() and public.is_member(couple_id::text);
$$;

-- أي فرد من الثنائي يحذف الملف من السيرفر بعد استلامه، وحجم أكبر وأنواع أكثر
drop policy media_remove on storage.objects;
create policy media_remove on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_member(split_part(name, '/', 1)));
update storage.buckets set file_size_limit = 26214400, allowed_mime_types = null where id = 'media';

-- ===== مؤشر الرسائل الجديدة =====
create table public.chat_reads (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  last_id bigint not null default 0
);
alter table public.chat_reads enable row level security;
revoke all on public.chat_reads from anon, authenticated;

create function public.badges() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'chat', (select count(*) from public.messages m
      where m.couple_id = public.my_couple_id() and m.sender <> auth.uid() and not m.deleted
        and not (auth.uid() = any(m.hidden_by))
        and m.id > coalesce((select last_id from public.chat_reads where user_id = auth.uid()), 0)),
    'letters', (select count(*) from public.future_letters l
      where l.couple_id = public.my_couple_id() and l.sender <> auth.uid() and l.open_at <= now() and l.seen_at is null));
$$;

create function public.chat_read() returns void
language sql security definer set search_path = '' as $$
  insert into public.chat_reads (user_id, last_id)
  select auth.uid(), coalesce(max(id), 0) from public.messages where couple_id = public.my_couple_id()
  on conflict (user_id) do update set last_id = excluded.last_id;
$$;

revoke execute on function public.media_ack(bigint), public.letter_ack(bigint), public.badges(), public.chat_read() from public, anon;
grant execute on function public.media_ack(bigint), public.letter_ack(bigint), public.badges(), public.chat_read() to authenticated;

commit;
