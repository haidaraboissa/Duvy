-- Duvy: تحديث 0.4 (مؤشر المزاج). يُشغّل مرة واحدة
begin;

create table public.cycles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  last_start date not null,
  cycle_len int not null check (cycle_len between 21 and 40),
  period_len int not null check (period_len between 2 and 10),
  share boolean not null default false
);
alter table public.cycles enable row level security;
create policy own_cycle_read on public.cycles for select to authenticated using (user_id = (select auth.uid()));
create policy own_cycle_delete on public.cycles for delete to authenticated using (user_id = (select auth.uid()));
revoke all on public.cycles from anon, authenticated;
grant select, delete on public.cycles to authenticated;

create function public.save_cycle(p_last date, p_cycle int, p_period int, p_share boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and gender = 'female') then
    raise exception 'AUTH';
  end if;
  insert into public.cycles values (auth.uid(), p_last, p_cycle, p_period, p_share)
  on conflict (user_id) do update set last_start = excluded.last_start,
    cycle_len = excluded.cycle_len, period_len = excluded.period_len, share = excluded.share;
end $$;

-- يعيد اسم المرحلة فقط. الشريك لا يرى التواريخ، ولا يرى شيئاً دون موافقتها
create function public.mood_phase(p_today date, p_partner boolean) returns text
language plpgsql stable security definer set search_path = '' as $$
declare who uuid; c public.cycles; day int; peak int;
begin
  if p_partner then
    select case when a = auth.uid() then b else a end into who
      from public.couples where active and auth.uid() in (a, b);
  else
    who := auth.uid();
  end if;
  select * into c from public.cycles where user_id = who and (share or not p_partner);
  if not found or abs(p_today - current_date) > 1 then return null; end if;
  day := p_today - c.last_start + 1;
  if day < 1 then return null; end if;
  -- لا نخمّن بعد انتهاء الدورة المسجلة
  if day > c.cycle_len then return 'old'; end if;
  peak := c.cycle_len - 14;
  if day <= c.period_len then return 'rest';
  elsif day > c.cycle_len - 5 then return 'soft';
  elsif day between peak - 2 and peak + 1 then return 'glow';
  elsif day < peak then return 'up';
  else return 'calm';
  end if;
end $$;

revoke execute on function public.save_cycle(date, int, int, boolean), public.mood_phase(date, boolean) from public, anon;
grant execute on function public.save_cycle(date, int, int, boolean), public.mood_phase(date, boolean) to authenticated;

commit;
