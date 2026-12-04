-- Duvy: تحديث 0.6 (تاريخ الارتباط، حالة الاتصال، مفتاح بحث يوتيوب). يُشغّل مرة واحدة
begin;

alter table public.couples add column anniversary date;

create or replace function public.my_couple() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('id', c.id, 'since', coalesce((c.anniversary + time '12:00')::timestamptz, c.created_at), 'partner_name', p.name)
  from public.couples c
  join public.profiles p on p.id = case when c.a = auth.uid() then c.b else c.a end
  where c.active and auth.uid() in (c.a, c.b) limit 1;
$$;

create function public.set_anniversary(p_day date) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_day is null or p_day > current_date + 1 or p_day < date '1940-01-01' then raise exception 'BAD_DATE'; end if;
  update public.couples set anniversary = p_day where id = public.my_couple_id();
end $$;

create table public.presence (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  seen_at timestamptz not null
);
alter table public.presence enable row level security;
revoke all on public.presence from anon, authenticated;

-- يسجّل أني متصل (أو خرجت)، ويعيد إن كان الشريك متصلاً
create function public.heartbeat(p_here boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare other uuid;
begin
  if not exists (select 1 from public.profiles where id = auth.uid()) then raise exception 'AUTH'; end if;
  insert into public.presence values (auth.uid(), case when p_here then now() else 'epoch'::timestamptz end)
    on conflict (user_id) do update set seen_at = excluded.seen_at;
  select case when a = auth.uid() then b else a end into other
    from public.couples where active and auth.uid() in (a, b);
  return exists (select 1 from public.presence where user_id = other and seen_at > now() - interval '40 seconds');
end $$;

create table public.couple_settings (
  couple_id uuid primary key references public.couples(id) on delete cascade,
  youtube_key text not null check (youtube_key ~ '^[A-Za-z0-9_-]{20,100}$')
);
alter table public.couple_settings enable row level security;
create policy read_settings on public.couple_settings for select to authenticated using (public.is_member(couple_id::text));
revoke all on public.couple_settings from anon, authenticated;
grant select on public.couple_settings to authenticated;

create function public.set_youtube_key(p_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id();
begin
  if cid is null then raise exception 'AUTH'; end if;
  insert into public.couple_settings values (cid, p_key)
    on conflict (couple_id) do update set youtube_key = excluded.youtube_key;
end $$;

revoke execute on function public.set_anniversary(date), public.heartbeat(boolean), public.set_youtube_key(text) from public, anon;
grant execute on function public.set_anniversary(date), public.heartbeat(boolean), public.set_youtube_key(text) to authenticated;

commit;
