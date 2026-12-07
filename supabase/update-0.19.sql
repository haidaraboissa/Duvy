-- Duvy: تحديث 0.19 (إضافة الدب إلى أنواع الحيوانات). يُشغّل مرة واحدة
begin;
alter table public.pets drop constraint if exists pets_kind_check;
alter table public.pets add constraint pets_kind_check check (kind in ('cat','dog','bear','rabbit','fish','bird'));
commit;
