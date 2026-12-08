-- Core schema for "Español con Sara": profiles, plans, payments, lessons, live classes, security log.
-- Every table has RLS. Access rules:
--   student    -> only their own rows
--   teacher    -> their own rows and the rows of the students assigned to them
--   superadmin -> everything, but only with an MFA (aal2) session
-- The superadmin role is never self-assigned: only the server (service role) can grant it.

-- ───────────── Types ─────────────
create type public.app_role as enum ('superadmin', 'teacher', 'student');
create type public.plan_type as enum ('basic', 'pro');
create type public.level_code as enum ('A1', 'A2', 'B1', 'B2', 'C1', 'C2');
create type public.payment_method as enum ('whatsapp', 'bank_transfer', 'cash', 'other');

-- ───────────── Tables ─────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role public.app_role not null default 'student',
  level public.level_code not null default 'A1',
  teacher_id uuid references public.profiles (id) on delete set null,
  locale text not null default 'ar' check (locale in ('ar', 'es')),
  blocked boolean not null default false,
  created_at timestamptz not null default now()
);
create index profiles_teacher_idx on public.profiles (teacher_id);
create index profiles_role_idx on public.profiles (role);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  plan public.plan_type not null,
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  activated_by uuid references public.profiles (id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  constraint subscriptions_dates check (expires_at > starts_at)
);
create index subscriptions_student_idx on public.subscriptions (student_id, expires_at desc);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  amount numeric(10, 2) check (amount is null or amount >= 0),
  currency text not null default 'MAD',
  method public.payment_method not null default 'bank_transfer',
  paid_at timestamptz not null default now(),
  recorded_by uuid references public.profiles (id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);
create index payments_student_idx on public.payments (student_id, paid_at desc);

create table public.levels (
  code public.level_code primary key,
  sort smallint not null unique,
  available boolean not null default false
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  level public.level_code not null references public.levels (code),
  title jsonb not null default '{}'::jsonb, -- { "ar": "...", "es": "..." }
  sort integer not null default 0,
  video_url text, -- videos are added at the very end
  created_at timestamptz not null default now()
);
create index lessons_level_idx on public.lessons (level, sort);

create table public.progress (
  student_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);

create table public.live_classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  level public.level_code not null references public.levels (code),
  title text not null,
  starts_at timestamptz not null,
  duration_min smallint not null default 60 check (duration_min between 15 and 240),
  max_students smallint not null default 15 check (max_students between 1 and 50),
  -- Google Meet for now; a self-hosted Jitsi room URL later. The app only ever opens this link.
  meet_url text,
  created_at timestamptz not null default now()
);
create index live_classes_starts_idx on public.live_classes (starts_at);

-- Security log. Written only by the server (service role). user_id is null for failed logins.
create table public.activity_log (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  email text,
  action text not null,
  ip text,
  user_agent text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index activity_log_created_idx on public.activity_log (created_at desc);
create index activity_log_failed_idx on public.activity_log (action, email, created_at desc);

-- Public settings (WhatsApp number...). Readable by everyone, writable by the superadmin.
create table public.app_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);

insert into public.levels (code, sort, available) values
  ('A1', 1, true), ('A2', 2, true), ('B1', 3, false),
  ('B2', 4, false), ('C1', 5, false), ('C2', 6, false);

insert into public.app_settings (key, value) values ('whatsapp_number', '');

-- ───────────── Helper functions ─────────────
-- SECURITY DEFINER so policies can read profiles without recursing into profiles' own RLS.
create or replace function public.my_role()
returns public.app_role
language sql stable security definer set search_path = ''
as $$
  select p.role from public.profiles p where p.id = (select auth.uid()) and not p.blocked
$$;

-- Superadmin only counts with an MFA-verified (aal2) session.
create or replace function public.is_superadmin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.my_role() = 'superadmin' and (select auth.jwt() ->> 'aal') = 'aal2', false)
$$;

create or replace function public.is_teacher_of(student uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles s
    where s.id = student and s.teacher_id = (select auth.uid()) and public.my_role() = 'teacher'
  )
$$;

-- Active plan of a student right now (null when none). Pro includes everything in Basic.
create or replace function public.active_plan(student uuid)
returns public.plan_type
language sql stable security definer set search_path = ''
as $$
  select s.plan from public.subscriptions s
  join public.profiles p on p.id = s.student_id
  where s.student_id = student and not p.blocked
    and s.starts_at <= now() and s.expires_at > now()
  order by (s.plan = 'pro') desc, s.expires_at desc
  limit 1
$$;

revoke execute on function public.my_role(), public.is_superadmin(), public.is_teacher_of(uuid),
  public.active_plan(uuid) from anon, public;
grant execute on function public.my_role(), public.is_superadmin(), public.is_teacher_of(uuid),
  public.active_plan(uuid) to authenticated;

-- ───────────── Triggers ─────────────
-- New auth user -> student profile. Role always starts as student.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, locale)
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    case when new.raw_user_meta_data ->> 'locale' = 'es' then 'es' else 'ar' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.handle_user_email_change()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- Protected profile columns. Users may edit their own name and locale only.
-- The superadmin (aal2) may change role/teacher/level/blocked, but never grant 'superadmin';
-- that is reserved for the server (service role / postgres).
create or replace function public.guard_profile_update()
returns trigger
language plpgsql set search_path = ''
as $$
declare
  trusted boolean := current_user in ('service_role', 'postgres', 'supabase_admin');
begin
  if trusted then
    return new;
  end if;
  if new.id <> old.id or new.email <> old.email or new.created_at <> old.created_at then
    raise exception 'profile identity fields are read-only' using errcode = '42501';
  end if;
  if (new.role, new.teacher_id, new.level, new.blocked)
     is distinct from (old.role, old.teacher_id, old.level, old.blocked) then
    if not public.is_superadmin() then
      raise exception 'not allowed to change protected profile fields' using errcode = '42501';
    end if;
    if new.role = 'superadmin' and old.role <> 'superadmin' then
      raise exception 'superadmin cannot be granted from the app' using errcode = '42501';
    end if;
    if old.role = 'superadmin' and new.role <> 'superadmin' then
      raise exception 'superadmin cannot be demoted from the app' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create trigger guard_profile_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- A teacher assignment must point to a teacher.
create or replace function public.check_teacher_assignment()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.teacher_id is not null and not exists (
    select 1 from public.profiles t where t.id = new.teacher_id and t.role = 'teacher'
  ) then
    raise exception 'teacher_id must reference a teacher' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger check_teacher_assignment
  before insert or update of teacher_id on public.profiles
  for each row execute function public.check_teacher_assignment();

-- ───────────── RLS ─────────────
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.levels enable row level security;
alter table public.lessons enable row level security;
alter table public.progress enable row level security;
alter table public.live_classes enable row level security;
alter table public.activity_log enable row level security;
alter table public.app_settings enable row level security;

-- profiles
create policy "profiles: read own" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "profiles: teacher reads own students" on public.profiles for select to authenticated
  using (teacher_id = (select auth.uid()) and (select public.my_role()) = 'teacher');
create policy "profiles: superadmin reads all" on public.profiles for select to authenticated
  using ((select public.is_superadmin()));
create policy "profiles: update own" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "profiles: superadmin updates" on public.profiles for update to authenticated
  using ((select public.is_superadmin())) with check ((select public.is_superadmin()));

-- subscriptions
create policy "subscriptions: read own" on public.subscriptions for select to authenticated
  using (student_id = (select auth.uid()));
create policy "subscriptions: teacher reads students" on public.subscriptions for select to authenticated
  using ((select public.is_teacher_of(student_id)));
create policy "subscriptions: superadmin all" on public.subscriptions for all to authenticated
  using ((select public.is_superadmin())) with check ((select public.is_superadmin()));

-- payments (teachers do not see money)
create policy "payments: read own" on public.payments for select to authenticated
  using (student_id = (select auth.uid()));
create policy "payments: superadmin all" on public.payments for all to authenticated
  using ((select public.is_superadmin())) with check ((select public.is_superadmin()));

-- levels: public catalogue
create policy "levels: read" on public.levels for select to anon, authenticated using (true);
create policy "levels: superadmin writes" on public.levels for all to authenticated
  using ((select public.is_superadmin())) with check ((select public.is_superadmin()));

-- lessons: staff, or students with an active plan
create policy "lessons: read" on public.lessons for select to authenticated
  using (
    (select public.my_role()) in ('superadmin', 'teacher')
    or (select public.active_plan((select auth.uid()))) is not null
  );
create policy "lessons: superadmin writes" on public.lessons for all to authenticated
  using ((select public.is_superadmin())) with check ((select public.is_superadmin()));

-- progress: kept forever; students write it only while their plan is active
create policy "progress: read own" on public.progress for select to authenticated
  using (student_id = (select auth.uid()));
create policy "progress: write own while active" on public.progress for insert to authenticated
  with check (student_id = (select auth.uid()) and (select public.active_plan((select auth.uid()))) is not null);
create policy "progress: teacher reads students" on public.progress for select to authenticated
  using ((select public.is_teacher_of(student_id)));
create policy "progress: superadmin all" on public.progress for all to authenticated
  using ((select public.is_superadmin())) with check ((select public.is_superadmin()));

-- live classes: Pro students of that level, the teacher who owns it, the superadmin
create policy "live: pro students read their level" on public.live_classes for select to authenticated
  using (
    (select public.active_plan((select auth.uid()))) = 'pro'
    and level = (select p.level from public.profiles p where p.id = (select auth.uid()))
  );
create policy "live: teacher manages own" on public.live_classes for all to authenticated
  using (teacher_id = (select auth.uid()) and (select public.my_role()) = 'teacher')
  with check (teacher_id = (select auth.uid()) and (select public.my_role()) = 'teacher');
create policy "live: superadmin all" on public.live_classes for all to authenticated
  using ((select public.is_superadmin())) with check ((select public.is_superadmin()));

-- activity log: superadmin reads; only the server writes (service role bypasses RLS)
create policy "activity: superadmin reads" on public.activity_log for select to authenticated
  using ((select public.is_superadmin()));

-- settings
create policy "settings: read" on public.app_settings for select to anon, authenticated using (true);
create policy "settings: superadmin writes" on public.app_settings for update to authenticated
  using ((select public.is_superadmin())) with check ((select public.is_superadmin()));

-- ───────────── Superadmin RPCs over auth sessions ─────────────
create or replace function public.admin_list_sessions()
returns table (
  session_id uuid, user_id uuid, email text, full_name text, role public.app_role,
  created_at timestamptz, refreshed_at timestamptz, user_agent text, ip text, aal text
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_superadmin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
    select s.id, s.user_id, p.email, p.full_name, p.role, s.created_at,
           coalesce(s.refreshed_at::timestamptz, s.updated_at), s.user_agent, host(s.ip), s.aal::text
    from auth.sessions s
    join public.profiles p on p.id = s.user_id
    where s.not_after is null or s.not_after > now()
    order by coalesce(s.refreshed_at::timestamptz, s.updated_at) desc nulls last
    limit 200;
end;
$$;

create or replace function public.admin_revoke_session(target_session uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_superadmin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  delete from auth.sessions where id = target_session;
end;
$$;

create or replace function public.admin_revoke_user_sessions(target_user uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_superadmin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  delete from auth.sessions where user_id = target_user;
end;
$$;

revoke execute on function public.admin_list_sessions(), public.admin_revoke_session(uuid),
  public.admin_revoke_user_sessions(uuid) from anon, public;
grant execute on function public.admin_list_sessions(), public.admin_revoke_session(uuid),
  public.admin_revoke_user_sessions(uuid) to authenticated;

-- Trigger functions are not meant to be called directly.
revoke execute on function public.handle_new_user(), public.handle_user_email_change(),
  public.guard_profile_update(), public.check_teacher_assignment() from anon, authenticated, public;
