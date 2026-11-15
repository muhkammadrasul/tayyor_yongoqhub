-- =====================================================================
-- Yong'oq Hub — boshlang'ich ma'lumotlar bazasi sxemasi (Supabase / PostgreSQL)
--
-- Asos: texnik topshiriqning 6-bo'limi + 8-bo'limdagi tuzatishlar.
-- Qanday ishga tushiriladi: docs/SETUP.md ga qarang
--   (Supabase -> SQL Editor -> shu faylni to'liq nusxalab "Run" bosing).
-- Bu fayl bir marta ishga tushiriladi. Parollar, admin login yoki maxfiy
-- ma'lumotlar bu faylda YO'Q.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Yordamchi funksiyalar
-- ---------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 2. Foydalanuvchilar (Supabase Auth bilan bog'langan)
--    id = auth.users.id, shuning uchun Google va email/parol bitta
--    foydalanuvchi yozuviga bog'lanadi (dublikat bo'lmaydi).
-- ---------------------------------------------------------------------

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email varchar(255) not null unique,
  first_name varchar(120) not null default '',
  last_name varchar(120) not null default '',
  full_name varchar(255) generated always as (btrim(first_name || ' ' || last_name)) stored,
  avatar_url text,
  interests text,
  role varchar(50) not null default 'student' check (role in ('student', 'admin')),
  profile_visibility varchar(20) not null default 'private' check (profile_visibility in ('private', 'public')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger users_set_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- Administrator ekanini tekshiradi. RLS siyosatlarida ishlatiladi.
-- security definer: users jadvalidagi RLS ichida o'zini chaqirib qolmasligi uchun.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users u
    where u.id = (select auth.uid()) and u.role = 'admin'
  );
$$;

-- Oddiy foydalanuvchi o'zining rolini ("admin") yoki emailini o'zgartira olmaydi.
-- Rolni faqat ishonchli joydan (SQL Editor yoki service_role) o'zgartirish mumkin.
create or replace function public.protect_user_columns()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- auth.uid() null bo'lsa — bu SQL Editor yoki service_role (ishonchli chaqiruv)
  if (select auth.uid()) is not null then
    if new.role is distinct from old.role then
      raise exception 'Rolni o‘zgartirishga ruxsat yo‘q';
    end if;
    if new.id is distinct from old.id or new.email is distinct from old.email then
      raise exception 'Bu maydonlarni o‘zgartirib bo‘lmaydi';
    end if;
  end if;
  return new;
end;
$$;

create trigger users_protect_columns
  before update on public.users
  for each row execute function public.protect_user_columns();

-- Yangi foydalanuvchi ro'yxatdan o'tganda profil yozuvi avtomatik yaratiladi.
-- Rol HAR DOIM 'student' bo'ladi (admin ro'yxatdan o'tish orqali berilmaydi).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  full_meta text := coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '');
  first_meta text := coalesce(new.raw_user_meta_data ->> 'first_name', new.raw_user_meta_data ->> 'given_name', split_part(full_meta, ' ', 1), '');
  last_meta text := coalesce(new.raw_user_meta_data ->> 'last_name', new.raw_user_meta_data ->> 'family_name', nullif(btrim(substr(full_meta, length(split_part(full_meta, ' ', 1)) + 1)), ''), '');
begin
  insert into public.users (id, email, first_name, last_name, avatar_url)
  values (
    new.id,
    new.email,
    left(first_meta, 120),
    left(last_meta, 120),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 3. Kurslar tuzilmasi
-- ---------------------------------------------------------------------

-- Yo'nalishlar (kategoriyalar). Administrator yaratadi.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  title varchar(255) not null,
  slug varchar(255) not null unique,
  icon varchar(50) not null default 'layers',
  order_index int not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  title varchar(255) not null,
  slug varchar(255) not null unique,
  description text,
  cover_path text,                       -- Supabase Storage: course-covers bucket ichidagi yo'l
  level varchar(50) not null default 'Boshlang‘ich',
  status varchar(20) not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  order_index int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index courses_category_idx on public.courses (category_id);
create index courses_status_order_idx on public.courses (status, order_index);
create trigger courses_set_updated_at before update on public.courses
  for each row execute function public.set_updated_at();

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title varchar(255) not null,
  status varchar(20) not null default 'draft' check (status in ('draft', 'published')),
  order_index int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index modules_course_idx on public.modules (course_id, order_index);
create trigger modules_set_updated_at before update on public.modules
  for each row execute function public.set_updated_at();

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  title varchar(255) not null,
  description text,
  media_type varchar(20) not null default 'youtube' check (media_type in ('youtube', 'mp4')),
  youtube_url text,                      -- media_type = 'youtube' bo'lsa
  video_path text,                       -- media_type = 'mp4' bo'lsa: lesson-videos bucket ichidagi yo'l
  video_size_bytes bigint,
  theory_content text,                   -- Markdown
  status varchar(20) not null default 'draft' check (status in ('draft', 'published')),
  order_index int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  -- Nashr qilinadigan darsda tanlangan turdagi video bo'lishi shart (qoralamada shart emas)
  constraint lessons_published_needs_video check (
    status = 'draft'
    or (media_type = 'youtube' and youtube_url is not null and btrim(youtube_url) <> '')
    or (media_type = 'mp4' and video_path is not null and btrim(video_path) <> '')
  )
);
create index lessons_module_idx on public.lessons (module_id, order_index);
create trigger lessons_set_updated_at before update on public.lessons
  for each row execute function public.set_updated_at();

-- Yuklab olinadigan fayllar (PDF, CPP)
create table public.lesson_attachments (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  file_title varchar(255) not null,
  file_path text not null,               -- lesson-files bucket ichidagi yo'l
  file_type varchar(10) not null check (file_type in ('pdf', 'cpp')),
  file_size_bytes bigint,
  created_at timestamptz not null default timezone('utc', now())
);
create index lesson_attachments_lesson_idx on public.lesson_attachments (lesson_id);

-- Mashqlar (test, bo'sh joy, C++)
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  exercise_type varchar(20) not null check (exercise_type in ('quiz', 'fill_blank', 'cpp_code')),
  prompt_uz text not null,
  options_json jsonb,                    -- quiz: ["A variant", "B variant", "C variant", "D variant"]
  correct_answer text,                   -- quiz: to'g'ri variant raqami (0-3); fill_blank: [[...]] javoblar
  starter_code text,                     -- cpp_code: boshlang'ich kod
  expected_output text,                  -- cpp_code: kutilgan standart chiqish
  order_index int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  -- Test (quiz) da aniq 4 ta variant (A, B, C, D) bo'lishi shart
  constraint exercises_quiz_options check (
    exercise_type <> 'quiz'
    or (
      case when jsonb_typeof(options_json) = 'array'
           then jsonb_array_length(options_json) = 4
           else false end
    )
  )
);
create index exercises_lesson_idx on public.exercises (lesson_id, order_index);

-- ---------------------------------------------------------------------
-- 4. Talaba faolligi
-- ---------------------------------------------------------------------

create table public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  video_watched boolean not null default false,
  quiz_score numeric(5, 2) not null default 0.0,
  quiz_done boolean not null default false,
  blank_passed boolean not null default false,
  cpp_passed boolean not null default false,
  is_completed boolean not null default false,   -- "Dars ko'rildi"
  completed_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, lesson_id)
);
create index user_progress_lesson_idx on public.user_progress (lesson_id);
create trigger user_progress_set_updated_at before update on public.user_progress
  for each row execute function public.set_updated_at();

-- Har bir urinish (tahlil: qaysi mashqda xato ko'p bo'lyapti)
create table public.exercise_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  is_correct boolean not null,
  answer_text text,
  stdout text,
  compile_error text,
  created_at timestamptz not null default timezone('utc', now())
);
create index exercise_attempts_exercise_idx on public.exercise_attempts (exercise_id, is_correct);
create index exercise_attempts_user_idx on public.exercise_attempts (user_id, created_at desc);

-- Sevimli kurslar
create table public.course_favorites (
  user_id uuid not null references public.users (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, course_id)
);

-- Sayt tashriflari (admin statistikasi). visitor_hash — IP/brauzerdan olingan
-- qaytarib bo'lmaydigan hash; shaxsiy ma'lumot saqlanmaydi.
create table public.site_visits (
  id bigint generated always as identity primary key,
  path text not null,
  visitor_hash text,
  user_id uuid references public.users (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);
create index site_visits_created_idx on public.site_visits (created_at desc);

-- ---------------------------------------------------------------------
-- 5. Tartibni o'zgartirish (drag-and-drop) — order_index ni avtomatik yangilaydi
-- ---------------------------------------------------------------------

create or replace function public.admin_reorder(p_table text, p_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Ruxsat yo‘q' using errcode = '42501';
  end if;
  if p_table not in ('categories', 'courses', 'modules', 'lessons', 'exercises') then
    raise exception 'Noto‘g‘ri jadval';
  end if;
  execute format(
    'update public.%I t set order_index = o.ord - 1 from unnest($1) with ordinality as o(id, ord) where t.id = o.id',
    p_table
  ) using p_ids;
end;
$$;

-- ---------------------------------------------------------------------
-- 6. Admin analitikasi (faqat administrator chaqira oladi)
-- ---------------------------------------------------------------------

-- Xatosi ko'p mashqlar
create or replace function public.admin_exercise_error_rates(p_limit int default 20)
returns table (
  exercise_id uuid,
  lesson_id uuid,
  lesson_title varchar,
  exercise_type varchar,
  prompt_uz text,
  attempts bigint,
  wrong bigint,
  error_rate numeric
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not public.is_admin() then
    raise exception 'Ruxsat yo‘q' using errcode = '42501';
  end if;
  return query
  select e.id, l.id, l.title::varchar, e.exercise_type::varchar, e.prompt_uz,
         count(a.id) as attempts,
         count(a.id) filter (where not a.is_correct) as wrong,
         round(100.0 * count(a.id) filter (where not a.is_correct) / nullif(count(a.id), 0), 1) as error_rate
  from public.exercises e
  join public.lessons l on l.id = e.lesson_id
  join public.exercise_attempts a on a.exercise_id = e.id
  group by e.id, l.id, l.title, e.exercise_type, e.prompt_uz
  having count(a.id) > 0
  order by 8 desc nulls last, 6 desc
  limit greatest(p_limit, 1);
end;
$$;

-- Mashhur darslar (yakunlaganlar soni bo'yicha)
create or replace function public.admin_popular_lessons(p_limit int default 10)
returns table (
  lesson_id uuid,
  lesson_title varchar,
  course_title varchar,
  started bigint,
  completed bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not public.is_admin() then
    raise exception 'Ruxsat yo‘q' using errcode = '42501';
  end if;
  return query
  select l.id, l.title::varchar, c.title::varchar,
         count(p.id) as started,
         count(p.id) filter (where p.is_completed) as completed
  from public.lessons l
  join public.modules m on m.id = l.module_id
  join public.courses c on c.id = m.course_id
  left join public.user_progress p on p.lesson_id = l.id
  group by l.id, l.title, c.title
  order by 4 desc, 5 desc
  limit greatest(p_limit, 1);
end;
$$;

-- Kunlik tashriflar
create or replace function public.admin_visits_by_day(p_days int default 14)
returns table (day date, visits bigint, unique_visitors bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not public.is_admin() then
    raise exception 'Ruxsat yo‘q' using errcode = '42501';
  end if;
  return query
  select (v.created_at at time zone 'utc')::date as day,
         count(*) as visits,
         count(distinct v.visitor_hash) as unique_visitors
  from public.site_visits v
  where v.created_at >= timezone('utc', now()) - make_interval(days => greatest(p_days, 1))
  group by 1
  order by 1;
end;
$$;

-- ---------------------------------------------------------------------
-- 7. Ommaviy profil ko'rinishi (faqat "ochiq" deb belgilanganlar, faqat xavfsiz maydonlar)
--    Email, rol va shaxsiy faollik bu yerda YO'Q.
-- ---------------------------------------------------------------------

create view public.public_profiles
with (security_invoker = false) as
select
  u.id,
  u.first_name,
  left(u.last_name, 1) as last_initial,
  u.avatar_url,
  u.interests,
  (select count(*) from public.user_progress p where p.user_id = u.id and p.is_completed) as completed_lessons
from public.users u
where u.profile_visibility = 'public';

-- ---------------------------------------------------------------------
-- 8. Row Level Security (RLS) — qatorlar darajasidagi himoya
-- ---------------------------------------------------------------------

alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_attachments enable row level security;
alter table public.exercises enable row level security;
alter table public.user_progress enable row level security;
alter table public.exercise_attempts enable row level security;
alter table public.course_favorites enable row level security;
alter table public.site_visits enable row level security;

-- users: o'zini ko'radi va faqat shaxsiy maydonlarini tahrirlaydi; admin hammani ko'radi
create policy users_select_own on public.users
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy users_update_own on public.users
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Kontent: mehmonlar va talabalar faqat NASHR QILINGAN narsani ko'radi
create policy categories_select_all on public.categories
  for select to anon, authenticated using (true);

create policy courses_select_published on public.courses
  for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

create policy modules_select_published on public.modules
  for select to anon, authenticated
  using (
    (select public.is_admin())
    or (status = 'published' and exists (
      select 1 from public.courses c where c.id = course_id and c.status = 'published'))
  );

create policy lessons_select_published on public.lessons
  for select to anon, authenticated
  using (
    (select public.is_admin())
    or (status = 'published' and exists (
      select 1 from public.modules m join public.courses c on c.id = m.course_id
      where m.id = module_id and m.status = 'published' and c.status = 'published'))
  );

create policy attachments_select_visible on public.lesson_attachments
  for select to anon, authenticated
  using (exists (select 1 from public.lessons l where l.id = lesson_id));  -- lessons RLS ni qo'llaydi

create policy exercises_select_visible on public.exercises
  for select to anon, authenticated
  using (exists (select 1 from public.lessons l where l.id = lesson_id));  -- lessons RLS ni qo'llaydi

-- Admin: kontentni to'liq boshqaradi
create policy categories_admin_all on public.categories for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy courses_admin_all on public.courses for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy modules_admin_all on public.modules for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy lessons_admin_all on public.lessons for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy attachments_admin_all on public.lesson_attachments for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy exercises_admin_all on public.exercises for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Progress va urinishlar: o'qish — o'ziniki (admin — hammasi).
-- YOZISH faqat serverdan (service_role) — to'g'ri javobni tekshirgandan keyin,
-- shunda talaba brauzer orqali o'ziga "dars ko'rildi" yozib qo'ya olmaydi.
create policy progress_select_own on public.user_progress
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy attempts_select_own on public.exercise_attempts
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Sevimlilar: faqat o'ziniki
create policy favorites_own on public.course_favorites
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Tashriflar: brauzerdan to'g'ridan-to'g'ri o'qib/yozib bo'lmaydi (siyosat yo'q = taqiqlangan).
-- Yozish — serverdan (service_role), o'qish — admin_visits_by_day() funksiyasi orqali.

-- ---------------------------------------------------------------------
-- 9. Ustun darajasidagi himoya: to'g'ri javoblar brauzerga chiqmaydi
--    Talaba exercises jadvalidan correct_answer va expected_output ni o'qiy olmaydi.
--    Javobni serverdagi tekshiruv yo'li (service_role) biladi va tekshiradi.
-- ---------------------------------------------------------------------

revoke select on public.exercises from anon, authenticated;
grant select (id, lesson_id, exercise_type, prompt_uz, options_json, starter_code, order_index, created_at)
  on public.exercises to anon, authenticated;

-- Foydalanuvchi o'z profilida faqat shu maydonlarni o'zgartira oladi
revoke update on public.users from authenticated;
grant update (first_name, last_name, avatar_url, interests, profile_visibility) on public.users to authenticated;

-- Ommaviy profil ko'rinishini hamma ko'ra oladi
grant select on public.public_profiles to anon, authenticated;

-- ---------------------------------------------------------------------
-- 10. Fayl ombori (Supabase Storage)
--     Hajm chegaralari "Project Settings -> Storage" dagi umumiy limitdan oshmasligi kerak
--     (bepul tarifda har bir fayl uchun 50 MB). docs/SETUP.md ga qarang.
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('course-covers', 'course-covers', true, 5242880,   array['image/jpeg', 'image/png', 'image/webp']),
  ('lesson-videos', 'lesson-videos', true, 52428800,  array['video/mp4']),
  ('lesson-files',  'lesson-files',  true, 20971520,  array['application/pdf', 'text/x-c++src', 'text/plain', 'application/octet-stream'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Hamma ochiq bucket'lardan o'qiy oladi; yuklash, almashtirish va o'chirish faqat admin
create policy storage_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('course-covers', 'lesson-videos', 'lesson-files'));

create policy storage_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id in ('course-covers', 'lesson-videos', 'lesson-files') and (select public.is_admin()));

create policy storage_admin_update on storage.objects
  for update to authenticated
  using (bucket_id in ('course-covers', 'lesson-videos', 'lesson-files') and (select public.is_admin()))
  with check (bucket_id in ('course-covers', 'lesson-videos', 'lesson-files') and (select public.is_admin()));

create policy storage_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id in ('course-covers', 'lesson-videos', 'lesson-files') and (select public.is_admin()));
