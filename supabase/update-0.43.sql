-- ===== حذف الحساب من التطبيق (0.48) =====
-- يمسح المستخدم كل بياناته: الحذف من auth.users ينزل بالتتالي على كل الجداول.
create or replace function public.my_media_paths() returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(name), '[]'::json) from storage.objects
  where bucket_id = 'media' and owner_id = (select auth.uid())::text;
$$;

create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'NO_USER'; end if;
  delete from storage.objects where bucket_id = 'media' and owner_id = uid::text;
  delete from auth.users where id = uid;
end $$;

revoke all on function public.my_media_paths() from public, anon;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.my_media_paths() to authenticated;
grant execute on function public.delete_my_account() to authenticated;
