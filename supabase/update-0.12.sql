-- Duvy: تحديث 0.12 (أربعة ستايلات جديدة للتطبيق). يُشغّل مرة واحدة، بعد 0.11
begin;

alter table public.couples drop constraint couples_style_check;
-- الستايلات القديمة (نبيتي، ليل، بحر، ربيع) انتهت: من اختارها يرجع للافتراضي
update public.couples set style = 'clay';
alter table public.couples alter column style set default 'clay';
alter table public.couples add constraint couples_style_check check (style in ('clay','glass','neu','vibrant'));

commit;
