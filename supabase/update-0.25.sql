-- 0.25: الدبدوب والخاتم والشمس صارت هدايا VIP تُشترى بنقاط الأزهار
begin;

create or replace function public.send_gift(p_kind text) returns void
language plpgsql security definer set search_path = '' as $$
declare other uuid; cid uuid;
begin
  select id, case when a = auth.uid() then b else a end into cid, other
    from public.couples where active and auth.uid() in (a, b);
  if other is null then raise exception 'AUTH'; end if;
  if left(p_kind, 2) = 'f_' and not exists (select 1 from public.garden_harvests
      where couple_id = cid and flower = substr(p_kind, 3)) then raise exception 'GIFT_LOCKED'; end if;
  if p_kind in ('crown', 'gem') then raise exception 'GIFT_PAID'; end if;
  if p_kind in ('moon', 'star', 'lock', 'key', 'miss', 'bear', 'ring', 'sun') then
    update public.couple_points set points = points - public.vip_price()
      where couple_id = cid and points >= public.vip_price();
    if not found then raise exception 'GIFT_POINTS'; end if;
  end if;
  update public.gifts set featured = false where recipient = other;
  insert into public.gifts (sender, recipient, kind, featured) values (auth.uid(), other, p_kind, true);
end $$;

commit;
