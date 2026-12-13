-- 0.32: إشعارات Firebase (FCM) لوضع الأصدقاء والتطبيق مغلق
create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists public.push_tokens (
  token text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  updated_at timestamptz not null default now()
);
create index if not exists push_tokens_user on public.push_tokens (user_id);
alter table public.push_tokens enable row level security;

create table if not exists public.push_config (k text primary key, v text not null);
alter table public.push_config enable row level security;
insert into public.push_config (k, v) values
  ('url', 'https://ctrpemnhxjonnpfzugyl.supabase.co/functions/v1/push'),
  ('secret', replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-',''))
on conflict (k) do nothing;

alter table public.friend_letters add column if not exists pushed boolean not null default true;
alter table public.friend_letters alter column pushed set default false;

create or replace function public.register_push(p_token text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'AUTH'; end if;
  if p_token is null or char_length(p_token) not between 20 and 400 then raise exception 'BAD_TOKEN'; end if;
  insert into public.push_tokens (token, user_id) values (p_token, auth.uid())
  on conflict (token) do update set user_id = auth.uid(), updated_at = now();
end $$;

create or replace function public.unregister_push(p_token text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.push_tokens where token = p_token and user_id = auth.uid();
end $$;

-- إرسال طلب للدالة الطرفية (داخلي)
create or replace function public.push_post(p_body jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare u text; s text;
begin
  select v into u from public.push_config where k = 'url';
  select v into s from public.push_config where k = 'secret';
  perform net.http_post(url := u, body := p_body,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', s));
exception when others then null;
end $$;

create or replace function public.friend_msg_push() returns trigger
language plpgsql security definer set search_path = '' as $$
declare rcpt uuid[]; k text;
begin
  if new.kind = 'text' then k := case when new.recipient is null then 'fr_push_grp' else 'fr_push_msg' end;
  elsif new.kind = 'nudge' then k := 'fr_ping_miss';
  elsif new.kind = 'touch' then k := 'fr_ping_touch';
  elsif new.kind = 'gift' then k := 'fr_ping_gift';
  elsif new.kind = 'drawing' then k := 'fr_ping_draw';
  else k := 'fr_ping_media'; end if;
  if new.recipient is not null then
    rcpt := array[new.recipient];
  else
    select coalesce(array_agg(m.user_id), '{}') into rcpt from public.friend_members m
     where m.group_id = new.group_id and m.left_at is null and m.user_id <> new.sender;
  end if;
  select coalesce(array_agg(r), '{}') into rcpt from unnest(rcpt) r
   where not exists (select 1 from public.friend_blocks b where b.blocker = r and b.blocked = new.sender);
  if array_length(rcpt, 1) is null then return new; end if;
  perform public.push_post(jsonb_build_object('t', k, 'sender', new.sender, 'to', to_jsonb(rcpt),
    'alert', (new.kind = 'nudge' and new.body = 'alert')));
  return new;
exception when others then return new;
end $$;
drop trigger if exists friend_msg_push on public.friend_msgs;
create trigger friend_msg_push after insert on public.friend_msgs
  for each row execute function public.friend_msg_push();

create or replace function public.friend_letters_push() returns void
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  for r in with u as (update public.friend_letters set pushed = true
           where pushed = false and open_at <= now() returning sender, recipient) select sender, recipient from u loop
    perform public.push_post(jsonb_build_object('t', 'fr_ping_letter', 'sender', r.sender,
      'to', jsonb_build_array(r.recipient), 'alert', false));
  end loop;
end $$;

select cron.unschedule('friend_letters_push') where exists (select 1 from cron.job where jobname = 'friend_letters_push');
select cron.schedule('friend_letters_push', '* * * * *', 'select public.friend_letters_push()');

revoke all on function public.push_post(jsonb), public.friend_msg_push(), public.friend_letters_push() from public, anon, authenticated;
revoke all on function public.register_push(text), public.unregister_push(text) from public, anon;
grant execute on function public.register_push(text), public.unregister_push(text) to authenticated;

-- صلاحيات حساب الخدمة للدالة الطرفية (أقل ما يلزم)
grant select on public.push_config to service_role;
grant select, delete on public.push_tokens to service_role;
grant select (id, name) on public.profiles to service_role;
