-- 0.52: any member of a friends group can rename the group
create or replace function public.rename_group(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid := public.my_group_id(); n text := trim(coalesce(p_name,''));
begin
  if g is null then raise exception 'AUTH'; end if;
  if char_length(n) < 1 or char_length(n) > 30 then raise exception 'BAD_NAME'; end if;
  update public.friend_groups set name = n where id = g;
end $$;
revoke all on function public.rename_group(text) from public, anon;
grant execute on function public.rename_group(text) to authenticated;
