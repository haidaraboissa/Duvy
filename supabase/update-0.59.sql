-- 0.59: emoji reactions on messages (couple mode)
create table public.message_reactions (
  message_id bigint not null references public.messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null check (emoji in ('👍','❤️','😂','😮','😢','🔥')),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id)
);
alter table public.message_reactions enable row level security;
revoke all on public.message_reactions from anon, authenticated;

create function public.react(p_id bigint, p_emoji text) returns void
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_couple_id();
begin
  if cid is null or auth.uid() is null then raise exception 'AUTH'; end if;
  if not exists (select 1 from messages where id = p_id and couple_id = cid) then raise exception 'AUTH'; end if;
  if exists (select 1 from message_reactions where message_id = p_id and user_id = auth.uid() and emoji = p_emoji) then
    delete from message_reactions where message_id = p_id and user_id = auth.uid();
  else
    insert into message_reactions (message_id, user_id, emoji) values (p_id, auth.uid(), p_emoji)
    on conflict (message_id, user_id) do update set emoji = excluded.emoji, created_at = now();
  end if;
end $$;

create function public.list_reactions() returns json
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id();
begin
  if cid is null then return '[]'::json; end if;
  return (select coalesce(json_agg(json_build_object('m', r.message_id, 'u', r.user_id, 'e', r.emoji)), '[]'::json)
          from message_reactions r join messages m on m.id = r.message_id
          where m.couple_id = cid and m.id > (select coalesce(max(id),0) - 400 from messages where couple_id = cid));
end $$;

revoke execute on function public.react(bigint, text), public.list_reactions() from public, anon;
grant execute on function public.react(bigint, text), public.list_reactions() to authenticated;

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
    'reactions',(select count(*)||':'||coalesce(max(r.created_at)::text,'') from message_reactions r join messages m on m.id=r.message_id where m.couple_id=cid)
  ) into r;
  return r;
end $$;
revoke execute on function public.couple_pulse() from public, anon;
grant execute on function public.couple_pulse() to authenticated;
