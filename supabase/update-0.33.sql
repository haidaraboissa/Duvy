-- 0.33: الرسمات تُحفظ تلقائياً في الذكريات (حبيبين وأصدقاء)
create or replace function public.memories_timeline(p_before timestamptz default null) returns json
language sql stable security definer set search_path = '' as $$
  with c as (select * from public.couples where id = public.my_couple_id()),
  items as (
    select case when s.message_id is null then 'photo' else 'saved' end as type,
      m.id, m.created_at as at, m.sender, m.kind, m.body, m.media_path, null::text as gift, m.media_local, m.media_taken_at
    from c
    join public.messages m on m.couple_id = c.id
    left join public.memories s on s.couple_id = m.couple_id and s.message_id = m.id
    where not m.deleted and not (auth.uid() = any(m.hidden_by))
      and (s.message_id is not null or m.kind = 'image')
    union all
    select 'gift', g.id, g.created_at, g.sender, null, null, null, g.kind, null::boolean, null::timestamptz
    from c
    join public.gifts g on (g.sender = c.a and g.recipient = c.b) or (g.sender = c.b and g.recipient = c.a)
    union all
    select 'harvest', h.id, h.created_at, h.harvested_by, null, null, null, 'f_' || h.flower, null::boolean, null::timestamptz
    from c
    join public.garden_harvests h on h.couple_id = c.id
    union all
    select 'drawing', d.id, d.created_at, d.sender, null, null, d.path, null, null::boolean, null::timestamptz
    from c
    join public.drawings d on d.couple_id = c.id
  )
  select coalesce(json_agg(row_to_json(x) order by x.at desc), '[]'::json) from (
    select * from items where p_before is null or at < p_before order by at desc limit 30
  ) x;
$$;

create or replace function public.friend_memories_list() returns json
language plpgsql stable security definer set search_path = '' as $$
declare g uuid := public.my_group_id();
begin
  if g is null then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x order by x.at desc) from (
    select 'saved' as type, m.id, m.body, m.author as who, m.saved_by, m.created_at as at,
        exists (select 1 from public.friend_members f where f.group_id = g and f.user_id = m.author and f.left_at is not null) as faded
      from public.friend_memories m where m.group_id = g
    union all
    select 'harvest', h.id, h.flower, h.harvested_by, null::uuid, h.created_at,
        exists (select 1 from public.friend_members f where f.group_id = g and f.user_id = h.harvested_by and f.left_at is not null)
      from public.garden_harvests h join public.friend_keys k on k.couple_id = h.couple_id and k.group_id = g and k.kind = 'garden'
    union all
    select 'drawing', d.id, d.id::text, d.sender, null::uuid, d.created_at,
        exists (select 1 from public.friend_members f where f.group_id = g and f.user_id = d.sender and f.left_at is not null)
      from public.friend_drawings d where d.group_id = g and auth.uid() in (d.sender, d.recipient)
    order by at desc limit 200) x), '[]'::json);
end $$;

create or replace function public.send_friend_drawing(p_to uuid, p_preview text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); d bigint; v bigint;
begin
  if g is null then raise exception 'AUTH'; end if;
  if p_to is null or p_to = auth.uid() or not exists (select 1 from public.friend_members where group_id = g and user_id = p_to and left_at is null) then
    raise exception 'AUTH'; end if;
  if p_preview is null or p_preview not like 'data:image/%' then raise exception 'BODY'; end if;
  if exists (select 1 from public.friend_blocks where (blocker = p_to and blocked = auth.uid()) or (blocker = auth.uid() and blocked = p_to)) then
    raise exception 'BLOCKED'; end if;
  perform pg_advisory_xact_lock(hashtext('fd' || auth.uid()::text));
  if public.friend_drawings_left() = 0 then raise exception 'DRAW_LIMIT'; end if;
  if exists (select 1 from public.friend_upsets where group_id = g and user_id = p_to and target = auth.uid())
     and (select count(*) from public.friend_msgs where group_id = g and sender = auth.uid() and recipient = p_to
           and created_at > now() - interval '1 hour') >= 2 then
    raise exception 'UPSET_LIMIT'; end if;
  insert into public.friend_drawings (group_id, sender, recipient, preview) values (g, auth.uid(), p_to, p_preview) returning id into d;
  insert into public.friend_msgs (group_id, sender, recipient, kind, body) values (g, auth.uid(), p_to, 'drawing', d::text) returning id into v;
  return v;
end $$;
