-- 0.71: Duvy AI assistant (couple mode). Sees activity only (games, songs, gifts, days together, occasions).
-- NEVER touches cycles/health. Messages are shared only when BOTH partners opted in.
create table public.ai_consent (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  share_messages boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.ai_consent enable row level security;
revoke all on public.ai_consent from anon, authenticated;

create table public.ai_usage (
  couple_id uuid not null references public.couples(id) on delete cascade,
  day date not null,
  n int not null default 0,
  primary key (couple_id, day)
);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;

-- daily limit per couple: free 3, Plus 15 (paywall_on() false => everyone gets the Plus limit)
create function public.ai_limit(p_user uuid) returns int
language sql stable security definer set search_path = public as $$
  select case when not public.paywall_on() or public.has_plus(p_user) then 15 else 3 end
$$;
revoke execute on function public.ai_limit(uuid) from public, anon, authenticated;

create function public.ai_state() returns json
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); o uuid; mine boolean; theirs boolean; used int; lim int;
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  select case when a = me then b else a end into o from couples where id = cid;
  select coalesce(share_messages,false) into mine from (select 1) x left join ai_consent on user_id = me;
  select coalesce(share_messages,false) into theirs from (select 1) x left join ai_consent on user_id = o;
  select coalesce(n,0) into used from (select 1) x left join ai_usage u on u.couple_id = cid and u.day = (now() at time zone 'utc')::date;
  lim := public.ai_limit(me);
  return json_build_object('mine', mine, 'partner', theirs, 'limit', lim, 'left', greatest(lim - coalesce(used,0), 0));
end $$;

create function public.ai_set_share(p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.my_couple_id() is null then raise exception 'AUTH'; end if;
  insert into ai_consent (user_id, share_messages, updated_at) values (auth.uid(), p_on, now())
  on conflict (user_id) do update set share_messages = excluded.share_messages, updated_at = now();
end $$;

-- called by the edge function (with the user's JWT) only after a successful AI answer
create function public.ai_take() returns int
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); lim int; used int;
begin
  if cid is null or auth.uid() is null then raise exception 'AUTH'; end if;
  lim := public.ai_limit(auth.uid());
  insert into ai_usage (couple_id, day, n) values (cid, (now() at time zone 'utc')::date, 1)
  on conflict (couple_id, day) do update set n = ai_usage.n + 1 returning n into used;
  return greatest(lim - used, 0);
end $$;

-- activity summary for the assistant. No cycles, no health, no private daily answers.
create function public.ai_context() returns json
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); o uuid; both_share boolean; c record;
        mn text; pn text; since date; res json; msgs json := '[]'::json;
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  select * into c from couples where id = cid;
  o := case when c.a = me then c.b else c.a end;
  select name into mn from profiles where id = me;
  select name into pn from profiles where id = o;
  since := coalesce(c.anniversary, c.created_at::date);
  select coalesce((select share_messages from ai_consent where user_id = me), false)
     and coalesce((select share_messages from ai_consent where user_id = o), false) into both_share;
  if both_share then
    select coalesce(json_agg(json_build_object('who', case when sender = me then 'me' else 'partner' end, 'text', left(body, 300)) order by id), '[]'::json) into msgs
    from (select id, sender, body from messages
          where couple_id = cid and kind = 'text' and not deleted and body is not null
            and body not like '🎧%' and body not like '📍%'
          order by id desc limit 30) m;
  end if;
  select json_build_object(
    'me', mn, 'partner', pn, 'days_together', greatest((now()::date - since), 0),
    'games', coalesce((select json_agg(json_build_object('kind', kind, 'when', updated_at::date, 'won_by', case when winner = me then 'me' when winner is null then null else 'partner' end))
                       from (select * from games where couple_id = cid order by updated_at desc limit 8) g), '[]'::json),
    'listened', coalesce((select json_agg(json_build_object('kind', kind, 'title', left(title, 80), 'from', case when sender = me then 'me' else 'partner' end))
                          from (select * from plays where couple_id = cid order by created_at desc limit 10) p), '[]'::json),
    'gifts', coalesce((select json_agg(json_build_object('kind', kind, 'from', case when sender = me then 'me' else 'partner' end))
                       from (select * from gifts where sender in (me, o) and recipient in (me, o) order by created_at desc limit 10) q), '[]'::json),
    'occasions', coalesce((select json_agg(json_build_object('title', left(title, 60), 'day', day))
                           from (select * from occasions where couple_id = cid and day >= now()::date order by day limit 5) oc), '[]'::json),
    'shared_messages', both_share, 'messages', msgs
  ) into res;
  return res;
end $$;

revoke execute on function public.ai_state(), public.ai_set_share(boolean), public.ai_take(), public.ai_context() from public, anon;
grant execute on function public.ai_state(), public.ai_set_share(boolean), public.ai_take(), public.ai_context() to authenticated;
