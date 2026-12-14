-- 0.41: نشاط الاستخدام (بموافقة المستخدم فقط) وفلاتر المشرف. يعتمد على 0.38 و0.39 و0.40.
create table public.user_usage (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  consent boolean not null,
  consent_at timestamptz not null default now(),
  country text check (country ~ '^[A-Z]{2}$'),
  last_seen timestamptz
);
create table public.user_activity (
  user_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  secs int not null default 0,
  primary key (user_id, day)
);
alter table public.user_usage enable row level security;
alter table public.user_activity enable row level security;
revoke all on public.user_usage, public.user_activity from anon, authenticated;

create function public.my_usage_consent() returns boolean
language sql stable security definer set search_path = '' as $$
  select consent from public.user_usage where user_id = auth.uid();
$$;

-- الرفض أو الإلغاء يمسح كل ما سُجّل
create function public.set_usage_consent(p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_on is null then raise exception 'AUTH'; end if;
  insert into public.user_usage (user_id, consent) values (auth.uid(), p_on)
    on conflict (user_id) do update set consent = p_on, consent_at = now(),
      country = case when p_on then public.user_usage.country end,
      last_seen = case when p_on then public.user_usage.last_seen end;
  if not p_on then delete from public.user_activity where user_id = auth.uid(); end if;
end $$;

-- يُستدعى كل دقيقة والتطبيق ظاهر. المدة يحسبها السيرفر من الفرق بين النبضتين
create function public.usage_ping(p_country text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare u public.user_usage; gap numeric;
begin
  select * into u from public.user_usage where user_id = auth.uid() for update;
  if u.user_id is null or not u.consent then return; end if;
  gap := extract(epoch from now() - u.last_seen);
  insert into public.user_activity (user_id, day, secs)
    values (auth.uid(), current_date, case when gap between 0 and 150 then least(gap, 90)::int else 0 end)
    on conflict (user_id, day) do update set secs = least(86400, public.user_activity.secs + excluded.secs);
  update public.user_usage set last_seen = now(),
    country = case when upper(btrim(p_country)) ~ '^[A-Z]{2}$' then upper(btrim(p_country)) else country end
    where user_id = auth.uid();
end $$;

-- لا نحتفظ بالمدد أكثر من 90 يوماً
select cron.schedule('duvy-usage-clean', '17 3 * * *', $$delete from public.user_activity where day < current_date - 90$$);

drop function public.admin_users(text);
create function public.admin_users(p_q text default '', p_country text default null, p_age_min int default null,
  p_age_max int default null, p_since_days int default null, p_sort text default 'new') returns json
language plpgsql security definer set search_path = '' as $$
declare q text := lower(btrim(coalesce(p_q, '')));
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x) from (
    select p.id, p.name, u.email, public.is_banned(p.id) as banned, p.id = auth.uid() as me,
      array(select g.plan from public.plus_grants g where g.user_id = p.id and (g.until is null or g.until > now())) as plans,
      (select count(*) from public.user_warnings w where w.user_id = p.id) as warnings,
      extract(year from age(p.birth))::int as age, u.created_at, s.country, s.last_seen,
      coalesce(s.consent, false) as shares, a.today, a.week, a.month, a.days
    from public.profiles p join auth.users u on u.id = p.id
    left join public.user_usage s on s.user_id = p.id
    cross join lateral (select
        coalesce(sum(secs) filter (where day = current_date), 0) as today,
        coalesce(sum(secs) filter (where day > current_date - 7), 0) as week,
        coalesce(sum(secs), 0) as month, count(*) as days
      from public.user_activity where user_id = p.id and day > current_date - 30) a
    where (q = '' or position(q in lower(p.name)) > 0 or position(q in lower(u.email)) > 0)
      and (p_country is null or s.country = p_country)
      and (p_age_min is null or extract(year from age(p.birth)) >= p_age_min)
      and (p_age_max is null or extract(year from age(p.birth)) <= p_age_max)
      and (p_since_days is null or u.created_at > now() - make_interval(days => p_since_days))
    order by case when p_sort = 'usage' then a.month end desc nulls last,
      case when p_sort = 'seen' then s.last_seen end desc nulls last, u.created_at desc
    limit 50) x), '[]'::json);
end $$;

create function public.admin_countries() returns json
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'AUTH'; end if;
  return coalesce((select json_agg(x) from (
    select country, count(*) as n from public.user_usage where country is not null group by country order by n desc) x), '[]'::json);
end $$;

revoke execute on function public.my_usage_consent(), public.set_usage_consent(boolean), public.usage_ping(text),
  public.admin_users(text, text, int, int, int, text), public.admin_countries() from public, anon;
grant execute on function public.my_usage_consent(), public.set_usage_consent(boolean), public.usage_ping(text),
  public.admin_users(text, text, int, int, int, text), public.admin_countries() to authenticated;
