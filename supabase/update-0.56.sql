-- 0.56: الاستماع المشترك: عند قبول أغنية/راديو تنزل رسالة بالدردشة وتنحفظ بالذكريات تلقائياً
create or replace function public.limit_when_upset() returns trigger
language plpgsql security definer set search_path = '' as $$
declare started timestamptz; span interval; allowed int; used int;
begin
  if coalesce(current_setting('duvy.auto', true), '') = '1' then return new; end if;
  select since into started from public.upsets where couple_id = new.couple_id;
  if started is null then return new; end if;
  perform pg_advisory_xact_lock(7423);
  if new.kind = 'text' then span := interval '1 hour'; allowed := 2;
  elsif new.kind = 'image' then span := interval '1 hour'; allowed := 1;
  else span := interval '1 day'; allowed := 1;
  end if;
  select count(*) into used from public.messages
    where couple_id = new.couple_id and sender = new.sender and kind = new.kind
      and created_at >= greatest(started, now() - span);
  if used >= allowed then raise exception 'UPSET_LIMIT'; end if;
  return new;
end $$;

create or replace function public.answer_play(p_id bigint, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.plays; mid bigint;
begin
  update public.plays set status = p_status, answered_at = now()
  where id = p_id and couple_id = public.my_couple_id()
    and ((p_status in ('accepted','declined') and status = 'pending' and sender <> auth.uid())
      or (p_status = 'stopped' and status in ('pending','accepted')))
  returning * into p;
  if p.id is not null and p_status = 'accepted' then
    perform set_config('duvy.auto', '1', true);
    insert into public.messages (couple_id, sender, kind, body)
      values (p.couple_id, p.sender, 'text', U&'\+01F3A7' || p.kind || '|' || p.title) returning id into mid;
    insert into public.memories (couple_id, message_id, added_by) values (p.couple_id, mid, auth.uid()) on conflict do nothing;
  end if;
end $$;
revoke execute on function public.answer_play(bigint, text) from public, anon;
grant execute on function public.answer_play(bigint, text) to authenticated;
