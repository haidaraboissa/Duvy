-- 0.60: daily question + streak (couple mode). Question text lives in the app; the DB stores answers only.
create table public.daily_answers (
  couple_id uuid not null references public.couples(id) on delete cascade,
  day date not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now(),
  primary key (couple_id, day, user_id)
);
alter table public.daily_answers enable row level security;
revoke all on public.daily_answers from anon, authenticated;

-- state for a day: my answer, partner's answer (visible only after I answered), current streak
create function public.daily_state(p_day date) returns json
language plpgsql stable security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid(); mine text; theirs text; both_today boolean; streak int := 0; d date;
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  if abs(p_day - (now() at time zone 'utc')::date) > 1 then raise exception 'DAY'; end if;
  select body into mine from daily_answers where couple_id = cid and day = p_day and user_id = me;
  select body into theirs from daily_answers where couple_id = cid and day = p_day and user_id <> me;
  both_today := mine is not null and theirs is not null;
  -- streak: consecutive days where both answered, ending today (if done) or yesterday
  d := case when both_today then p_day else p_day - 1 end;
  loop
    exit when (select count(*) from daily_answers where couple_id = cid and day = d) < 2;
    streak := streak + 1; d := d - 1;
    exit when streak >= 3650;
  end loop;
  return json_build_object('mine', mine, 'theirs', case when mine is not null then theirs end,
                           'partner_done', theirs is not null, 'streak', streak);
end $$;

create function public.daily_answer(p_day date, p_text text) returns void
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_couple_id(); me uuid := auth.uid();
begin
  if cid is null or me is null then raise exception 'AUTH'; end if;
  if abs(p_day - (now() at time zone 'utc')::date) > 1 then raise exception 'DAY'; end if;
  if char_length(trim(coalesce(p_text,''))) = 0 then raise exception 'BODY'; end if;
  insert into daily_answers (couple_id, day, user_id, body) values (cid, p_day, me, left(trim(p_text), 500))
  on conflict (couple_id, day, user_id) do nothing;
end $$;

revoke execute on function public.daily_state(date), public.daily_answer(date, text) from public, anon;
grant execute on function public.daily_state(date), public.daily_answer(date, text) to authenticated;
