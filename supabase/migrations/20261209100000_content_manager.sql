-- Content manager: everything a superadmin needs to run the school without code changes.
-- Levels and units, lessons with draft/published and plan visibility, files (video, PDF, audio,
-- images) in a private Storage bucket, exercises, editable landing texts and more settings.

-- ───────────── Levels and units ─────────────
alter table public.levels
  add column title jsonb not null default '{}'::jsonb,
  add column description jsonb not null default '{}'::jsonb;

create table public.units (
  id uuid primary key default gen_random_uuid(),
  level public.level_code not null references public.levels (code) on delete cascade,
  sort integer not null default 0,
  title jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index units_level_idx on public.units (level, sort);
alter table public.units enable row level security;
create policy "units: read" on public.units for select to authenticated using (true);
create policy "units: superadmin writes" on public.units for all to authenticated
  using ((select public.is_superadmin())) with check ((select public.is_superadmin()));
grant select on public.units to authenticated;
grant insert, update, delete on public.units to authenticated;
grant all on public.units to service_role;

-- ───────────── Lessons ─────────────
alter table public.lessons
  add column unit_id uuid references public.units (id) on delete set null,
  add column published boolean not null default true,
  add column min_plan public.plan_type not null default 'basic',
  add column body jsonb not null default '{}'::jsonb,          -- reading version { ar, es }
  add column video_kind text not null default 'none' check (video_kind in ('none', 'upload', 'url')),
  add column exercises jsonb not null default '[]'::jsonb check (jsonb_typeof(exercises) = 'array'),
  add column updated_at timestamptz not null default now();

-- Students see published lessons their plan includes (Pro sees Basic lessons too).
drop policy "lessons: read" on public.lessons;
create policy "lessons: read" on public.lessons for select to authenticated
  using (
    (select public.my_role()) in ('superadmin', 'teacher')
    or (
      published
      and (
        min_plan = 'basic' and (select public.active_plan((select auth.uid()))) is not null
        or min_plan = 'pro' and (select public.active_plan((select auth.uid()))) = 'pro'
      )
    )
  );

-- ───────────── Files of a lesson (private bucket, served with short-lived signed URLs) ─────────────
create table public.lesson_files (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  kind text not null check (kind in ('video', 'pdf', 'audio', 'image')),
  path text not null unique,
  name text not null,
  size_bytes bigint not null default 0,
  mime text not null default '',
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index lesson_files_lesson_idx on public.lesson_files (lesson_id, kind, sort);
alter table public.lesson_files enable row level security;
-- Reading a row only tells which files exist; the bytes need a signed URL made by the server.
create policy "files: read with lesson" on public.lesson_files for select to authenticated
  using (exists (select 1 from public.lessons l where l.id = lesson_id));
create policy "files: superadmin writes" on public.lesson_files for all to authenticated
  using ((select public.is_superadmin())) with check ((select public.is_superadmin()));
grant select, insert, update, delete on public.lesson_files to authenticated;
grant all on public.lesson_files to service_role;

-- Private bucket: no storage policies for app users, so only the server (service role) can
-- create upload URLs and signed download URLs after checking who is asking.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'lesson-media', 'lesson-media', false, 52428800,
  array['video/mp4', 'video/webm', 'application/pdf', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg',
        'image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- ───────────── Landing page texts (override the built-in dictionaries) ─────────────
create table public.site_content (
  locale text not null check (locale in ('ar', 'es')),
  path text not null check (path ~ '^[A-Za-z0-9_.]{1,120}$'),
  value text not null check (char_length(value) <= 4000),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null,
  primary key (locale, path)
);
alter table public.site_content enable row level security;
create policy "site content: read" on public.site_content for select to anon, authenticated using (true);
create policy "site content: superadmin writes" on public.site_content for all to authenticated
  using ((select public.is_superadmin())) with check ((select public.is_superadmin()));
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant all on public.site_content to service_role;

-- ───────────── More settings (edited in Admin > Settings) ─────────────
insert into public.app_settings (key, value) values
  ('expiry_warning_days', '3'),
  ('live_max_students', '15'),
  ('teachers_edit_lessons', 'false'),
  ('contact_email', ''),
  ('instagram_url', ''),
  ('tiktok_url', ''),
  ('youtube_url', ''),
  ('maintenance_mode', 'false'),
  ('maintenance_message', '')
on conflict (key) do nothing;

-- Teachers may edit lesson content when the superadmin allows it in settings.
create or replace function public.teachers_can_edit_lessons()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select value = 'true' from public.app_settings where key = 'teachers_edit_lessons'), false)
$$;
grant execute on function public.teachers_can_edit_lessons() to authenticated;

create policy "lessons: teachers update when allowed" on public.lessons for update to authenticated
  using ((select public.my_role()) = 'teacher' and (select public.teachers_can_edit_lessons()))
  with check ((select public.my_role()) = 'teacher' and (select public.teachers_can_edit_lessons()));
grant update (body, vocab, exercises, description, updated_at) on public.lessons to authenticated;

-- A teacher may only touch the teaching content (text, vocabulary, exercises), never structure.
create or replace function public.guard_lesson_update()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if public.my_role() = 'teacher' and
     (new.level, new.title, new.sort, new.video_url, new.unit_id, new.published, new.min_plan, new.video_kind)
     is distinct from
     (old.level, old.title, old.sort, old.video_url, old.unit_id, old.published, old.min_plan, old.video_kind) then
    raise exception 'teachers can only edit lesson content' using errcode = '42501';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger guard_lesson_update before update on public.lessons
  for each row execute function public.guard_lesson_update();
