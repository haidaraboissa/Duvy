-- 0.54: real durations for release. Run only right before publishing
-- (until then, "1 day of growth = 1 second" and free pet switching are handy for testing).
create or replace function public.day_secs() returns double precision
language sql stable set search_path = '' as $$ select 86400.0::double precision; $$;
create or replace function public.pet_change_secs() returns double precision
language sql stable set search_path = '' as $$ select 2592000::double precision; $$;
revoke execute on function public.day_secs(), public.pet_change_secs() from public, anon, authenticated;
