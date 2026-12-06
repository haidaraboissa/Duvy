-- Duvy: تحديث 0.13 (المظهر خاص بكل شخص). يُشغّل مرة واحدة، بعد 0.12
begin;

alter table public.profiles
  add column style text check (style in ('clay','glass','neu','vibrant')),
  add column tone text check (tone in ('pink','blue','classic'));

create function public.save_look(p_style text, p_tone text) returns void
language sql security definer set search_path = '' as $$
  update public.profiles set style = p_style, tone = p_tone where id = auth.uid();
$$;
revoke execute on function public.save_look(text, text) from public, anon;
grant execute on function public.save_look(text, text) to authenticated;

commit;
