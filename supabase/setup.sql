-- Duvy: المرحلة الأولى (الربط والشات). يُشغّل مرة واحدة في SQL Editor
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  gender text not null check (gender in ('male','female')),
  birth date not null
);
create table public.couples (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid not null references public.profiles(id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (a <> b)
);
create table public.pair_codes (
  code text primary key,
  owner uuid not null unique references public.profiles(id) on delete cascade,
  expires_at timestamptz not null
);
create table public.messages (
  id bigint generated always as identity primary key,
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('text','image','video','audio')),
  body text check (char_length(body) <= 4000),
  media_path text,
  created_at timestamptz not null default now(),
  check ((kind = 'text' and body is not null and media_path is null)
      or (kind <> 'text' and media_path like couple_id::text || '/%'))
);
create index on public.messages (couple_id, id);

create function public.is_member(c text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.couples
    where id::text = c and active and (select auth.uid()) in (a, b));
$$;

create function public.save_profile(p_name text, p_gender text, p_birth date) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'AUTH'; end if;
  if p_birth > current_date - interval '18 years' then raise exception 'AGE'; end if;
  insert into public.profiles values (auth.uid(), p_name, p_gender, p_birth)
  on conflict (id) do update set name = excluded.name, gender = excluded.gender, birth = excluded.birth;
end $$;

create function public.my_couple() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('id', c.id, 'since', c.created_at, 'partner_name', p.name)
  from public.couples c
  join public.profiles p on p.id = case when c.a = auth.uid() then c.b else c.a end
  where c.active and auth.uid() in (c.a, c.b) limit 1;
$$;

create function public.create_code() returns text
language plpgsql security definer set search_path = '' as $$
declare v text;
begin
  if not exists (select 1 from public.profiles where id = auth.uid()) then raise exception 'AUTH'; end if;
  if public.my_couple() is not null then raise exception 'PAIRED'; end if;
  v := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  delete from public.pair_codes where owner = auth.uid();
  insert into public.pair_codes values (v, auth.uid(), now() + interval '24 hours');
  return v;
end $$;

create function public.join_code(p_code text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare other uuid;
begin
  if not exists (select 1 from public.profiles where id = auth.uid()) then raise exception 'AUTH'; end if;
  -- قفل لمنع ربط الشخص نفسه مرتين في اللحظة ذاتها
  perform pg_advisory_xact_lock(7421);
  select owner into other from public.pair_codes
    where code = p_code and expires_at > now() and owner <> auth.uid();
  if other is null then return false; end if;
  if exists (select 1 from public.couples where active and (a in (other, auth.uid()) or b in (other, auth.uid())))
    then return false; end if;
  insert into public.couples (a, b) values (other, auth.uid());
  delete from public.pair_codes where owner in (other, auth.uid());
  return true;
end $$;

create function public.unpair() returns void
language sql security definer set search_path = '' as $$
  update public.couples set active = false where active and auth.uid() in (a, b);
$$;

alter table public.profiles enable row level security;
alter table public.couples enable row level security;
alter table public.pair_codes enable row level security;
alter table public.messages enable row level security;

create policy own_profile on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy read_messages on public.messages for select to authenticated
  using (public.is_member(couple_id::text));
create policy send_messages on public.messages for insert to authenticated
  with check (sender = (select auth.uid()) and public.is_member(couple_id::text));

revoke all on public.profiles, public.couples, public.pair_codes, public.messages from anon, authenticated;
grant select on public.profiles, public.messages to authenticated;
grant insert (couple_id, sender, kind, body, media_path) on public.messages to authenticated;

revoke execute on function public.is_member(text), public.save_profile(text,text,date), public.my_couple(),
  public.create_code(), public.join_code(text), public.unpair() from public, anon;
grant execute on function public.is_member(text), public.save_profile(text,text,date), public.my_couple(),
  public.create_code(), public.join_code(text), public.unpair() to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 10485760, array['image/*','video/*','audio/*']);
create policy media_read on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.is_member(split_part(name, '/', 1)));
create policy media_add on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_member(split_part(name, '/', 1)));
