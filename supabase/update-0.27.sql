-- 0.27: ألعاب جماعية للأصدقاء (2 إلى 4 لاعبين، بدون تعطيل عند غياب أحد)
begin;

create table public.friend_games (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.friend_groups(id) on delete cascade,
  kind text not null check (kind in ('know','pick','guess','dice','rps')),
  players uuid[] not null check (cardinality(players) between 2 and 4),
  state jsonb not null default '{}',
  turn uuid,
  version int not null default 0,
  done boolean not null default false,
  created_by uuid not null references public.profiles(id) on delete cascade,
  updated_at timestamptz not null default now(),
  check (pg_column_size(state) < 400000)
);
create index friend_games_group on public.friend_games (group_id, kind, id desc);
alter table public.friend_games enable row level security;

create or replace function public.friend_game_start(p_kind text, p_players uuid[], p_state jsonb, p_turn uuid default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); v bigint; pl uuid[];
begin
  if g is null then raise exception 'AUTH'; end if;
  select array_agg(distinct x) into pl from unnest(p_players || auth.uid()) x;
  if cardinality(pl) not between 2 and 4 or exists (
      select 1 from unnest(pl) x where not exists (select 1 from public.friend_members where group_id = g and user_id = x and left_at is null)) then
    raise exception 'PLAYERS'; end if;
  update public.friend_games set done = true where group_id = g and kind = p_kind and not done;
  insert into public.friend_games (group_id, kind, players, state, turn, created_by)
    values (g, p_kind, pl, p_state, p_turn, auth.uid()) returning id into v;
  return v;
end $$;

create or replace function public.friend_game_get(p_kind text) returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return (select row_to_json(x) from (
    select id, kind, players, state, turn, version, done, created_by, updated_at
      from public.friend_games where group_id = g and kind = p_kind order by id desc limit 1) x);
end $$;

-- ملخص خفيف لكل لعبة: لمن الدور وهل انتهت
create or replace function public.friend_games_list() returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x) from (
    select distinct on (kind) kind, id, players, turn, version, done, updated_at
      from public.friend_games where group_id = g order by kind, id desc) x), '[]'::json);
end $$;

create or replace function public.friend_game_put(p_id bigint, p_version int, p_state jsonb, p_turn uuid default null, p_done boolean default false) returns int
language plpgsql security definer set search_path = '' as $$
declare r public.friend_games;
begin
  select * into r from public.friend_games where id = p_id and group_id = public.my_group_id() for update;
  if r.id is null or not (auth.uid() = any (r.players)) then raise exception 'AUTH'; end if;
  if r.done then raise exception 'DONE'; end if;
  if r.version <> p_version then raise exception 'STALE'; end if;
  update public.friend_games set state = p_state, turn = p_turn, done = p_done, version = version + 1, updated_at = now() where id = p_id;
  return p_version + 1;
end $$;

revoke execute on function public.friend_game_start(text, uuid[], jsonb, uuid), public.friend_game_get(text),
  public.friend_games_list(), public.friend_game_put(bigint, int, jsonb, uuid, boolean) from public, anon;
grant execute on function public.friend_game_start(text, uuid[], jsonb, uuid), public.friend_game_get(text),
  public.friend_games_list(), public.friend_game_put(bigint, int, jsonb, uuid, boolean) to authenticated;

commit;
