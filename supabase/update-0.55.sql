-- 0.55: (1) delete_my_account must not touch storage.objects (Supabase forbids it; the app deletes the files through the Storage API first)
--       (2) refuse sign-ups with phone-style addresses (@phone.duvy.app): real email + confirmation code only
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'NO_USER'; end if;
  delete from auth.users where id = uid;
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

create or replace function public.block_phone_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email like '%@phone.duvy.app' then raise exception 'PHONE_SIGNUP_DISABLED'; end if;
  return new;
end $$;
revoke all on function public.block_phone_signup() from public, anon, authenticated;
drop trigger if exists auto_confirm_phone on auth.users;
drop function if exists public.auto_confirm_phone();
drop trigger if exists block_phone_signup on auth.users;
create trigger block_phone_signup before insert on auth.users
  for each row execute function public.block_phone_signup();
