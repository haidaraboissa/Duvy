-- Duvy: تحديث 0.19 (الدب + تبديل الحيوان). يُشغّل مرة واحدة
-- وضع التجربة: التبديل مسموح بلا قيد. للنسخة النهائية غيّروا الرقم 0 إلى 2592000 (شهر) في دالة pet_change_secs
begin;

alter table public.pets drop constraint if exists pets_kind_check;
alter table public.pets add constraint pets_kind_check check (kind in ('cat','dog','bear','rabbit','fish','bird'));
alter table public.pets add column if not exists kind_changed_at timestamptz not null default now();

create or replace function public.pet_change_secs() returns double precision
language sql stable set search_path = '' as $$ select 0::double precision; $$;  -- ← النسخة النهائية: 2592000

create or replace function public.pet_get() returns json
language sql stable security definer set search_path = '' as $$
  select (row_to_json(public.pet_now(p))::jsonb
          || jsonb_build_object('change_at', p.kind_changed_at + make_interval(secs => public.pet_change_secs())))::json
  from public.pets p where p.couple_id = public.my_couple_id();
$$;

create or replace function public.pet_choose(p_kind text, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare cid uuid := public.my_couple_id(); p public.pets;
begin
  if cid is null then raise exception 'AUTH'; end if;
  if p_kind not in ('cat','dog','bear','rabbit','fish','bird') or char_length(btrim(p_name)) not between 1 and 20 then
    raise exception 'BAD_TEXT'; end if;
  insert into public.pets (couple_id, kind, name) values (cid, p_kind, btrim(p_name)) on conflict do nothing;
  if found then return; end if;
  select * into p from public.pets where couple_id = cid for update;
  if p.kind = p_kind then
    update public.pets set name = btrim(p_name) where couple_id = cid;   -- تسمية جديدة فقط
  elsif now() < p.kind_changed_at + make_interval(secs => public.pet_change_secs()) then
    raise exception 'PET_LOCKED';
  else
    update public.pets set kind = p_kind, name = btrim(p_name), kind_changed_at = now() where couple_id = cid;
  end if;
end $$;

revoke execute on function public.pet_change_secs() from public, anon, authenticated;

commit;
