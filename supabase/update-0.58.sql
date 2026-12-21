-- 0.58: friends mode — when someone accepts "listen together", post a chat message
-- (no memory entry in friends mode).
create or replace function public.friend_play_answer(p_id bigint, p_ok boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); p record; first_join boolean;
begin
  if g is null then raise exception 'AUTH'; end if;
  select * into p from public.friend_plays x where x.id = p_id and x.group_id = g and x.live
     and (x.scope_to is null or x.scope_to = auth.uid() or x.sender = auth.uid());
  if not found then raise exception 'AUTH'; end if;
  first_join := p_ok and p.sender <> auth.uid()
    and not exists (select 1 from public.friend_play_votes v where v.play_id = p_id and v.user_id <> p.sender);
  insert into public.friend_play_votes (play_id, user_id, ok) values (p_id, auth.uid(), p_ok)
  on conflict (play_id, user_id) do update set ok = p_ok;
  if first_join then
    insert into public.friend_msgs (group_id, sender, recipient, kind, body)
    values (g, p.sender, p.scope_to, 'text', '🎧' || p.kind || '|' || left(p.title, 120));
  end if;
end $$;
revoke execute on function public.friend_play_answer(bigint, boolean) from public, anon;
grant execute on function public.friend_play_answer(bigint, boolean) to authenticated;
