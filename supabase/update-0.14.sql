-- Duvy 0.14: تعديل الرسائل + تذكير المناسبات
begin;

alter table public.messages add column if not exists edited_at timestamptz;

create or replace function public.edit_message(p_id bigint, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare t text := btrim(coalesce(p_body, ''));
begin
  if length(t) < 1 or length(t) > 4000 then raise exception 'BAD_TEXT'; end if;
  update public.messages set body = t, edited_at = now()
   where id = p_id and sender = auth.uid() and not deleted and kind = 'text'
     and body not like '📍 https://maps.google.com/%';
  if not found then raise exception 'NOT_EDITABLE'; end if;
end $$;
revoke execute on function public.edit_message(bigint, text) from public, anon;
grant execute on function public.edit_message(bigint, text) to authenticated;

alter table public.occasions add column if not exists remind_at timestamptz;
grant insert (remind_at) on public.occasions to authenticated;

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
    'occasion', (select coalesce(floor(extract(epoch from max(o.remind_at)))::bigint, 0) from public.occasions o
      where o.couple_id = c.id and o.remind_at <= now() and o.day >= current_date - 1),
    'garden', public.garden_due(c.id),
    'pet', public.pet_due(c.id),
    'mood', ph);
end $$;

commit;
