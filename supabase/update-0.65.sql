-- 0.73: AI cost control: free limit 2/day, global daily budget, generic-answer cache, plus flag in ai_state
create table public.ai_budget (day date primary key, used int not null default 0);
alter table public.ai_budget enable row level security;
revoke all on public.ai_budget from anon, authenticated;

create table public.ai_cache (id bigserial primary key, topic text not null, body text not null, created_at timestamptz not null default now());
create index ai_cache_topic_idx on public.ai_cache (topic, id desc);
alter table public.ai_cache enable row level security;
revoke all on public.ai_cache from anon, authenticated;

create or replace function public.ai_limit(p_user uuid) returns int
language sql stable security definer set search_path = public as $$
  select case when not public.paywall_on() or public.has_plus(p_user) then 15 else 2 end
$$;
revoke execute on function public.ai_limit(uuid) from public, anon, authenticated;

create or replace function public.ai_state() returns json
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); o uuid; mine boolean; theirs boolean; used int; lim int;
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  select case when a = me then b else a end into o from couples where id = cid;
  select coalesce(share_messages,false) into mine from (select 1) x left join ai_consent on user_id = me;
  select coalesce(share_messages,false) into theirs from (select 1) x left join ai_consent on user_id = o;
  select coalesce(n,0) into used from (select 1) x left join ai_usage u on u.couple_id = cid and u.day = (now() at time zone 'utc')::date;
  lim := public.ai_limit(me);
  return json_build_object('mine', mine, 'partner', theirs, 'limit', lim, 'left', greatest(lim - coalesce(used,0), 0),
                           'plus', (not public.paywall_on()) or public.has_plus(me));
end $$;

-- global daily budget (neurons estimate). Only the edge function (service role) may call it.
create function public.ai_budget_take(p_cost int, p_cap int) returns boolean
language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'utc')::date; u int;
begin
  insert into ai_budget (day, used) values (d, 0) on conflict (day) do nothing;
  update ai_budget set used = used + p_cost where day = d and used + p_cost <= p_cap returning used into u;
  return u is not null;
end $$;
revoke execute on function public.ai_budget_take(int, int) from public, anon, authenticated;
grant execute on function public.ai_budget_take(int, int) to service_role;
