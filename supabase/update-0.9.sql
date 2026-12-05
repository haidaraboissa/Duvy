-- Duvy: تحديث 0.9 (الألعاب، الستايلات، تذكير مزعوج منك، تعليق الصور). يُشغّل مرة واحدة
begin;

-- ===== ستايل مشترك للمحادثة وشريط الارتباط =====
alter table public.couples add column style text not null default 'rose' check (style in ('rose','night','sea','spring'));

create or replace function public.my_couple() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('id', c.id, 'since', coalesce((c.anniversary + time '12:00')::timestamptz, c.created_at),
    'partner_name', p.name, 'partner_gender', p.gender, 'style', c.style)
  from public.couples c
  join public.profiles p on p.id = case when c.a = auth.uid() then c.b else c.a end
  where c.active and auth.uid() in (c.a, c.b) limit 1;
$$;

create function public.set_style(p_style text) returns void
language sql security definer set search_path = '' as $$
  update public.couples set style = p_style where id = public.my_couple_id();
$$;

-- ===== الألعاب: الأسرار لا تخرج من السيرفر قبل وقتها، والنرد يُرمى في السيرفر =====
create table public.games (
  id bigint generated always as identity primary key,
  couple_id uuid not null references public.couples(id) on delete cascade,
  kind text not null check (kind in ('know','pick','guess','dice')),
  starter uuid not null references public.profiles(id) on delete cascade,
  turn uuid references public.profiles(id) on delete cascade,  -- من ننتظره، وفارغ حين تنتهي
  winner uuid references public.profiles(id) on delete set null,
  state jsonb not null default '{}',
  secret jsonb not null default '{}',
  last_by uuid not null,
  updated_at timestamptz not null default clock_timestamp()
);
create index on public.games (couple_id, kind, id);
alter table public.games enable row level security;
revoke all on public.games from anon, authenticated;

-- تطبيع بسيط ليقبل "قلعه" و"القلعة"
create function public.game_word(p text) returns text
language sql immutable set search_path = '' as $$
  select regexp_replace(translate(regexp_replace(lower(btrim(coalesce(p,''))), '[\u064B-\u0652\u0640]', '', 'g'),
    'أإآةى', 'اااهي'), '^ال|\s+', '', 'g');
$$;

create function public.game_view(g public.games) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('id', g.id, 'kind', g.kind, 'starter', g.starter, 'turn', g.turn, 'winner', g.winner,
    'state', g.state, 'updated_at', g.updated_at,
    -- صاحب السر يراه دائماً، والآخر بعد انتهاء الجولة فقط
    'secret', case when g.turn is null or g.starter = auth.uid() then g.secret end);
$$;

create function public.game_get(p_kind text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'round', (select public.game_view(g) from public.games g
      where g.couple_id = public.my_couple_id() and g.kind = p_kind order by g.id desc limit 1),
    'mine', (select count(*) from public.games where couple_id = public.my_couple_id() and kind = p_kind and winner = auth.uid()),
    'theirs', (select count(*) from public.games where couple_id = public.my_couple_id() and kind = p_kind and winner <> auth.uid()));
$$;

create function public.games_waiting() returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(kind), '[]'::json) from public.games where couple_id = public.my_couple_id() and turn = auth.uid();
$$;

create function public.game_start(p_kind text, p_data jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); other uuid; st jsonb := '{}'; se jsonb := '{}';
begin
  if cid is null then raise exception 'AUTH'; end if;
  select case when a = me then b else a end into other from public.couples where id = cid;
  perform pg_advisory_xact_lock(7426);
  if exists (select 1 from public.games where couple_id = cid and kind = p_kind and turn is not null) then
    raise exception 'GAME_BUSY';
  end if;
  if p_kind = 'know' then
    if coalesce(char_length(p_data->>'q'),0) not between 1 and 200 or coalesce(char_length(btrim(p_data->>'a')),0) not between 1 and 200 then
      raise exception 'GAME_DATA'; end if;
    st := jsonb_build_object('q', p_data->>'q'); se := jsonb_build_object('a', btrim(p_data->>'a'));
  elsif p_kind = 'pick' then
    if coalesce(char_length(p_data->>'a'),0) not between 1 and 60 or coalesce(char_length(p_data->>'b'),0) not between 1 and 60
       or coalesce(p_data->>'choice','') not in ('a','b') then raise exception 'GAME_DATA'; end if;
    st := jsonb_build_object('a', p_data->>'a', 'b', p_data->>'b'); se := jsonb_build_object('choice', p_data->>'choice');
  elsif p_kind = 'guess' then
    if char_length(public.game_word(p_data->>'word')) < 1 or char_length(p_data->>'word') > 30
       or coalesce(p_data->>'image','') not like 'data:image/%' or char_length(p_data->>'image') > 200000 then
      raise exception 'GAME_DATA'; end if;
    st := jsonb_build_object('image', p_data->>'image', 'tries', '[]'::jsonb); se := jsonb_build_object('word', btrim(p_data->>'word'));
  elsif p_kind = 'dice' then
    st := jsonb_build_object('scores', jsonb_build_object(me::text, 0, other::text, 0));
  else raise exception 'GAME_DATA';
  end if;
  insert into public.games (couple_id, kind, starter, turn, state, secret, last_by)
  values (cid, p_kind, me, case when p_kind = 'dice' then me else other end, st, se, me);
  -- الصور القديمة لا حاجة لها
  update public.games set state = state - 'image' where couple_id = cid and kind = 'guess' and turn is null;
end $$;

create function public.game_move(p_id bigint, p_data jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare g public.games; me uuid := auth.uid(); other uuid; nxt uuid; win uuid; d1 int; d2 int; total int; text_in text; ok boolean;
begin
  select * into g from public.games where id = p_id and couple_id = public.my_couple_id() for update;
  if not found or g.turn is distinct from me then raise exception 'GAME_TURN'; end if;
  select case when a = me then b else a end into other from public.couples where id = g.couple_id;
  if g.kind = 'know' then
    if me <> g.starter then
      text_in := btrim(p_data->>'guess');
      if coalesce(char_length(text_in),0) not between 1 and 200 then raise exception 'GAME_DATA'; end if;
      -- صاحب السؤال يحكم على الجواب
      g.state := g.state || jsonb_build_object('guess', text_in); nxt := g.starter;
    else
      ok := (p_data->>'ok')::boolean;
      if ok is null then raise exception 'GAME_DATA'; end if;
      g.state := g.state || jsonb_build_object('ok', ok);
      if ok then win := other; end if;
    end if;
  elsif g.kind = 'pick' then
    if coalesce(p_data->>'choice','') not in ('a','b') then raise exception 'GAME_DATA'; end if;
    g.state := g.state || jsonb_build_object('choice', p_data->>'choice', 'match', p_data->>'choice' = g.secret->>'choice');
  elsif g.kind = 'guess' then
    text_in := btrim(p_data->>'guess');
    if coalesce(char_length(text_in),0) not between 1 and 30 then raise exception 'GAME_DATA'; end if;
    g.state := jsonb_set(g.state, '{tries}', (g.state->'tries') || to_jsonb(text_in));
    if public.game_word(text_in) = public.game_word(g.secret->>'word') then
      win := me; g.state := g.state || '{"ok":true}';
    elsif jsonb_array_length(g.state->'tries') >= 5 then g.state := g.state || '{"ok":false}';
    else nxt := me;
    end if;
  else
    d1 := 1 + floor(random() * 6)::int; d2 := 1 + floor(random() * 6)::int;
    total := (g.state->'scores'->>me::text)::int + d1 + d2;
    g.state := jsonb_set(g.state, array['scores', me::text], to_jsonb(total))
      || jsonb_build_object('last', jsonb_build_object('by', me, 'd', jsonb_build_array(d1, d2)));
    if total >= 40 then win := me; else nxt := other; end if;
  end if;
  update public.games set state = g.state, turn = nxt, winner = win, last_by = me, updated_at = clock_timestamp() where id = g.id;
end $$;

-- آخر حركة من الشريك في أي لعبة (للتنبيه)
create function public.game_news_of(p_me uuid) returns bigint
language sql stable security definer set search_path = '' as $$
  select coalesce(floor(extract(epoch from max(g.updated_at)) * 1000), 0)::bigint from public.games g
  join public.couples c on c.id = g.couple_id and c.active
  where p_me in (c.a, c.b) and g.last_by <> p_me;
$$;
create function public.game_news() returns bigint
language sql stable security definer set search_path = '' as $$ select public.game_news_of(auth.uid()); $$;

-- ===== ذكرى الصورة مع تعليقها =====
create or replace function public.upset_memory() returns json
language plpgsql stable security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id(); u public.upsets; slot bigint; kinds text[] := '{}'; pick text;
        hearts constant text := U&'[\2764\+01F602\+01F923\+01F60D\+01F970\+01F618\+01F495\+01F496\+01F497]';
        mid bigint; result json;
begin
  select * into u from public.upsets where couple_id = cid;
  if not found then return null; end if;
  -- موعدان يومياً: 07:00 و 19:00 بتوقيت UTC
  slot := floor((extract(epoch from now()) - 25200) / 43200);

  if exists (select 1 from public.messages where couple_id = cid and not deleted and hidden_by = '{}'
             and created_at < u.since and body ~ hearts) then kinds := array_append(kinds, 'chat'); end if;
  if exists (select 1 from public.messages where couple_id = cid and not deleted and hidden_by = '{}'
             and created_at < u.since and kind = 'image') then kinds := array_append(kinds, 'photo'); end if;
  if exists (select 1 from public.nudges where couple_id = cid and created_at < u.since) then kinds := array_append(kinds, 'nudges'); end if;
  if exists (select 1 from public.messages where couple_id = cid and created_at < u.since) then kinds := array_append(kinds, 'time'); end if;
  if exists (select 1 from public.plays where couple_id = cid and kind = 'song' and status in ('accepted','stopped')
             and answered_at is not null and created_at < u.since) then kinds := array_append(kinds, 'song'); end if;
  if cardinality(kinds) = 0 then return null; end if;
  pick := kinds[1 + (slot % cardinality(kinds))];

  if pick = 'chat' then
    select id into mid from public.messages where couple_id = cid and not deleted and hidden_by = '{}'
      and created_at < u.since and body ~ hearts order by md5(id::text || slot::text) limit 1;
    select json_build_object('type', 'chat', 'rows', json_agg(row_to_json(x) order by x.id)) into result from (
      (select id, sender, kind, body, created_at from public.messages
        where couple_id = cid and not deleted and hidden_by = '{}' and id <= mid order by id desc limit 5)
      union all
      (select id, sender, kind, body, created_at from public.messages
        where couple_id = cid and not deleted and hidden_by = '{}' and id > mid and created_at < u.since order by id limit 4)
    ) x;
  elsif pick = 'photo' then
    select json_build_object('type', 'photo', 'sender', sender, 'path', media_path, 'caption', body, 'at', created_at) into result
      from public.messages where couple_id = cid and not deleted and hidden_by = '{}' and created_at < u.since
      and kind = 'image' order by md5(id::text || slot::text) limit 1;
  elsif pick = 'nudges' then
    select json_build_object('type', 'nudges', 'at', created_at::date, 'count', count(*)) into result
      from public.nudges where couple_id = cid and created_at < u.since
      group by created_at::date order by count(*) desc limit 1;
  elsif pick = 'time' then
    -- تقدير وقت الحديث: كل فترة 5 دقائق فيها رسالة
    select json_build_object('type', 'time', 'at', d, 'minutes', n * 5) into result from (
      select created_at::date as d, count(distinct floor(extract(epoch from created_at) / 300)) as n
      from public.messages where couple_id = cid and created_at < u.since group by 1 order by 2 desc limit 1) y;
  else
    select json_build_object('type', 'song', 'sender', sender, 'title', title, 'url', url, 'at', created_at) into result
      from public.plays where couple_id = cid and kind = 'song' and status in ('accepted','stopped')
      and answered_at is not null and created_at < u.since order by md5(id::text || slot::text) limit 1;
  end if;
  return result;
end $$;

-- ===== الإشعارات: دور اللعب وتذكير مزعوج منك =====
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
    'game', public.game_news_of(me),
    -- رقم موعد التذكير الحالي (07:00 و19:00 UTC)، نفسه للطرفين
    'remind', (select case when to_timestamp(floor((extract(epoch from now()) - 25200) / 43200) * 43200 + 25200) > u.since
        then floor((extract(epoch from now()) - 25200) / 43200)::bigint else 0 end
      from public.upsets u where u.couple_id = c.id),
    'mood', ph);
end $$;

revoke execute on function public.set_style(text), public.game_word(text), public.game_view(public.games),
  public.game_get(text), public.games_waiting(), public.game_start(text, jsonb), public.game_move(bigint, jsonb),
  public.game_news_of(uuid), public.game_news() from public, anon, authenticated;
grant execute on function public.set_style(text), public.game_get(text), public.games_waiting(),
  public.game_start(text, jsonb), public.game_move(bigint, jsonb), public.game_news() to authenticated;

commit;
