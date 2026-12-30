-- Tashrif qurilmasi statistikasi: telefon / kompyuter / planshet, operatsion tizim va brauzer.
-- Shaxsiy ma'lumot (IP, to'liq brauzer matni) saqlanmaydi, faqat shu uchta umumiy tur.
-- Supabase boshqaruv panelida: SQL Editor -> New query -> shu matnni joylab, Run bosing. Bir necha marta ishga tushirsa ham zarari yo'q.

alter table public.site_visits add column if not exists device text;
alter table public.site_visits add column if not exists os text;
alter table public.site_visits add column if not exists browser text;

create or replace function public.admin_device_stats(p_days int default 30)
returns table (kind text, label text, visits bigint, unique_visitors bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Ruxsat yo‘q' using errcode = '42501';
  end if;
  return query
  with v as (
    select s.device, s.os, s.browser, s.visitor_hash
    from public.site_visits s
    where s.created_at >= timezone('utc', now()) - make_interval(days => greatest(p_days, 1))
      and s.device is not null
  )
  select 'device'::text, v.device, count(*), count(distinct v.visitor_hash) from v group by v.device
  union all
  select 'os'::text, v.os, count(*), count(distinct v.visitor_hash) from v group by v.os
  union all
  select 'browser'::text, v.browser, count(*), count(distinct v.visitor_hash) from v group by v.browser
  order by 1, 3 desc;
end;
$$;
