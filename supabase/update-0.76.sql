-- Duvy: تحديث 0.76 (مظاهر جديدة: classic / cute / romantic / fantasy، والحيوي هو الافتراضي)
begin;
alter table public.profiles drop constraint if exists profiles_style_check;
update public.profiles set style = 'vibrant' where style in ('clay','glass','neu');
alter table public.profiles add constraint profiles_style_check
  check (style in ('vibrant','classic','cute','romantic','fantasy'));
commit;
