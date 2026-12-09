-- Duvy: تحديث 0.24b (الذكريات تُرجع حالة الوسائط المحلية)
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
  )
  select coalesce(json_agg(row_to_json(x) order by x.at desc), '[]'::json) from (
    select * from items where p_before is null or at < p_before order by at desc limit 30
  ) x;
$$;
