-- Duvy 0.67: (1) delivered/read ticks for chat, (2) partner approval for the shared pet
begin;

-- ===== 1) علامات الوصول والقراءة =====
alter table public.chat_reads add column if not exists delivered_id bigint not null default 0;

create or replace function public.chat_read() returns void
language sql security definer set search_path = '' as $$
  insert into public.chat_reads (user_id, last_id, delivered_id)
  select auth.uid(), coalesce(max(id), 0), coalesce(max(id), 0) from public.messages where couple_id = public.my_couple_id()
  on conflict (user_id) do update set last_id = excluded.last_id, delivered_id = excluded.delivered_id;
$$;

-- يُستدعى من تطبيق المستلم عند فتح التطبيق/المزامنة: الرسائل وصلت لجهازه
create function public.mark_delivered() returns void
language sql security definer set search_path = '' as $$
  insert into public.chat_reads (user_id, last_id, delivered_id)
  select auth.uid(), 0, coalesce(max(id), 0) from public.messages where couple_id = public.my_couple_id()
  on conflict (user_id) do update set delivered_id = greatest(public.chat_reads.delivered_id, excluded.delivered_id);
$$;

-- ماذا وصل/قرأ الشريك (آخر رقم رسالة)
create function public.chat_status() returns json
language plpgsql stable security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id(); o uuid; r public.chat_reads;
begin
  if cid is null then return null; end if;
  select case when a = auth.uid() then b else a end into o from public.couples where id = cid;
  select * into r from public.chat_reads where user_id = o;
  return json_build_object('read', coalesce(r.last_id, 0), 'delivered', greatest(coalesce(r.delivered_id, 0), coalesce(r.last_id, 0)));
end $$;

revoke execute on function public.mark_delivered(), public.chat_status() from public, anon;
grant execute on function public.mark_delivered(), public.chat_status() to authenticated;

-- ===== 2) الحيوان الأليف: الاختيار/التغيير يحتاج موافقة الشريك (وضع الزوجين) =====
create table public.pet_proposals (
  couple_id uuid primary key references public.couples(id) on delete cascade,
  proposer uuid not null,
  kind text not null,
  name text not null,
  created_at timestamptz not null default now()
);
alter table public.pet_proposals enable row level security;
revoke all on public.pet_proposals from anon, authenticated;

create or replace function public.pet_choose(p_kind text, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_pet_id(); p public.pets; grp uuid := public.my_group_id(); u int; shared boolean := false;
begin
  if cid is null then raise exception 'AUTH'; end if;
  if p_kind not in ('cat','dog','bear','rabbit','fish','bird') or char_length(btrim(p_name)) not between 1 and 20 then
    raise exception 'BAD_TEXT'; end if;
  if grp is not null then
    u := public.friend_pet_unit(grp, auth.uid());
    shared := public.friend_active_count(grp) = 2
      or (select count(*) from public.friend_units where group_id = grp and unit = u) > 1;
  end if;
  if shared and not exists (select 1 from public.pets where couple_id = cid) then
    update public.friend_picks set live = false where group_id = grp and kind = 'pet' and unit = u and live;
    insert into public.friend_picks (group_id, kind, unit, proposer, choice, name) values (grp, 'pet', u, auth.uid(), p_kind, btrim(p_name));
    return;
  end if;
  select * into p from public.pets where couple_id = cid for update;
  if found and p.kind = p_kind then
    update public.pets set name = btrim(p_name) where couple_id = cid;
    return;
  end if;
  if found and now() < p.kind_changed_at + make_interval(secs => public.pet_change_secs()) then
    raise exception 'PET_LOCKED';
  end if;
  if grp is null and exists (select 1 from public.couples where id = cid and a is not null and b is not null) then
    -- وضع الزوجين: اقتراح ينتظر موافقة الشريك
    insert into public.pet_proposals (couple_id, proposer, kind, name) values (cid, auth.uid(), p_kind, btrim(p_name))
    on conflict (couple_id) do update set proposer = excluded.proposer, kind = excluded.kind, name = excluded.name, created_at = now();
    return;
  end if;
  if found then
    update public.pets set kind = p_kind, name = btrim(p_name), kind_changed_at = now() where couple_id = cid;
  else
    insert into public.pets (couple_id, kind, name) values (cid, p_kind, btrim(p_name)) on conflict do nothing;
  end if;
end $$;

create function public.pet_prop_state() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('mine', proposer = auth.uid(), 'kind', kind, 'name', name)
  from public.pet_proposals where couple_id = public.my_pet_id();
$$;

create function public.pet_prop_answer(p_ok boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_pet_id(); q public.pet_proposals;
begin
  select * into q from public.pet_proposals where couple_id = cid for update;
  if not found then return; end if;
  if q.proposer = auth.uid() then
    if p_ok then raise exception 'AUTH'; end if;  -- لا يوافق على اقتراح نفسه؛ فقط يسحبه
    delete from public.pet_proposals where couple_id = cid; return;
  end if;
  if p_ok then
    insert into public.pets (couple_id, kind, name) values (cid, q.kind, q.name)
    on conflict (couple_id) do update set kind = excluded.kind, name = excluded.name, kind_changed_at = now();
  end if;
  delete from public.pet_proposals where couple_id = cid;
end $$;

revoke execute on function public.pet_prop_state(), public.pet_prop_answer(boolean) from public, anon;
grant execute on function public.pet_prop_state(), public.pet_prop_answer(boolean) to authenticated;

commit;
