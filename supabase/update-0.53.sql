-- 0.53: email confirmation at sign-up (6-digit code).
-- Phone-number accounts use a synthetic address (@phone.duvy.app) that cannot receive mail,
-- so they are confirmed automatically. Apply this BEFORE switching on "Confirm email" in Supabase.
create or replace function public.auto_confirm_phone() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email like '%@phone.duvy.app' and new.email_confirmed_at is null then
    new.email_confirmed_at := now();
  end if;
  return new;
end $$;
revoke all on function public.auto_confirm_phone() from public, anon, authenticated;
drop trigger if exists auto_confirm_phone on auth.users;
create trigger auto_confirm_phone before insert on auth.users
  for each row execute function public.auto_confirm_phone();
