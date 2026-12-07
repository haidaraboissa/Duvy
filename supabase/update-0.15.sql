-- Duvy 0.15: لعبتا حجرة ورقة مقص، وطرة ونقش
begin;

alter table public.games drop constraint if exists games_kind_check;
alter table public.games add constraint games_kind_check check (kind in ('know','pick','guess','dice','rps','coin'));

create or replace function public.game_start(p_kind text, p_data jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); other uuid; st jsonb := '{}'; se jsonb := '{}'; win uuid; flip text;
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
  elsif p_kind = 'rps' then
    if coalesce(p_data->>'choice','') not in ('rock','paper','scissors') then raise exception 'GAME_DATA'; end if;
    se := jsonb_build_object('choice', p_data->>'choice');
  elsif p_kind = 'coin' then
    -- طرة ونقش: الرمية تتم هنا فتصير نتيجة واحدة يراها الطرفان
    if coalesce(p_data->>'call','') not in ('heads','tails') then raise exception 'GAME_DATA'; end if;
    flip := case when random() < .5 then 'heads' else 'tails' end;
    st := jsonb_build_object('call', p_data->>'call', 'result', flip);
    win := case when flip = p_data->>'call' then me else other end;
  else raise exception 'GAME_DATA';
  end if;
  insert into public.games (couple_id, kind, starter, turn, winner, state, secret, last_by)
  values (cid, p_kind, me, case when p_kind = 'dice' then me when p_kind = 'coin' then null else other end, win, st, se, me);
  -- الصور القديمة لا حاجة لها
  update public.games set state = state - 'image' where couple_id = cid and kind = 'guess' and turn is null;
end $$;

create or replace function public.game_move(p_id bigint, p_data jsonb) returns void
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
  elsif g.kind = 'rps' then
    text_in := p_data->>'choice';
    if coalesce(text_in,'') not in ('rock','paper','scissors') then raise exception 'GAME_DATA'; end if;
    if text_in = g.secret->>'choice' then
      g.state := g.state || jsonb_build_object('choice', text_in, 'result', 'draw');
    elsif (g.secret->>'choice', text_in) in (('rock','scissors'),('scissors','paper'),('paper','rock')) then
      win := g.starter; g.state := g.state || jsonb_build_object('choice', text_in, 'result', 'starter');
    else
      win := me; g.state := g.state || jsonb_build_object('choice', text_in, 'result', 'other');
    end if;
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

commit;
