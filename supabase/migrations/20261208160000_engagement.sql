-- Engagement: avatar, daily activity (streak, XP, weekly goal), achievements, private lesson notes,
-- and richer lesson content (description + vocabulary used by the lesson games).

-- Avatar: name of one of the site's stickers (the app checks it against its own list).
alter table public.profiles add column avatar text check (avatar is null or avatar ~ '^[a-z0-9-]{1,40}$');
grant update (avatar) on public.profiles to authenticated;

-- Lesson content managed by the superadmin.
alter table public.lessons
  add column description jsonb not null default '{}'::jsonb,
  add column vocab jsonb not null default '[]'::jsonb check (jsonb_typeof(vocab) = 'array');

-- One row per student and day with activity. Days are counted in the school's time zone.
create table public.student_activity (
  student_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  xp integer not null default 0 check (xp between 0 and 5000),
  primary key (student_id, day)
);
alter table public.student_activity enable row level security;
create policy "activity: read own" on public.student_activity for select to authenticated
  using (student_id = (select auth.uid()));
create policy "activity: teacher reads students" on public.student_activity for select to authenticated
  using ((select public.is_teacher_of(student_id)));
create policy "activity: superadmin reads" on public.student_activity for select to authenticated
  using ((select public.is_superadmin()));
grant select on public.student_activity to authenticated;
grant all on public.student_activity to service_role;

create table public.student_achievements (
  student_id uuid not null references public.profiles (id) on delete cascade,
  code text not null check (code in (
    'first_lesson', 'five_lessons', 'ten_lessons', 'level_done',
    'streak_3', 'streak_7', 'streak_30', 'xp_100', 'xp_500', 'xp_1000'
  )),
  earned_at timestamptz not null default now(),
  primary key (student_id, code)
);
alter table public.student_achievements enable row level security;
create policy "achievements: read own" on public.student_achievements for select to authenticated
  using (student_id = (select auth.uid()));
create policy "achievements: teacher reads students" on public.student_achievements for select to authenticated
  using ((select public.is_teacher_of(student_id)));
create policy "achievements: superadmin reads" on public.student_achievements for select to authenticated
  using ((select public.is_superadmin()));
grant select on public.student_achievements to authenticated;
grant all on public.student_achievements to service_role;

-- Private notes a student writes on each lesson.
create table public.lesson_notes (
  student_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  body text not null default '' check (char_length(body) <= 4000),
  updated_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);
alter table public.lesson_notes enable row level security;
create policy "notes: own" on public.lesson_notes for all to authenticated
  using (student_id = (select auth.uid()))
  with check (student_id = (select auth.uid()));
grant select, insert, update, delete on public.lesson_notes to authenticated;
grant all on public.lesson_notes to service_role;

-- Today's date for the school.
create or replace function public.school_today()
returns date
language sql stable set search_path = ''
as $$ select (now() at time zone 'Europe/Madrid')::date $$;

-- Consecutive active days ending today (or yesterday, so the streak survives until tonight).
create or replace function public.current_streak(student uuid)
returns integer
language plpgsql stable security definer set search_path = ''
as $$
declare
  d date := public.school_today();
  n integer := 0;
begin
  if student <> (select auth.uid()) and not public.is_teacher_of(student) and not public.is_superadmin() then
    return 0;
  end if;
  if not exists (select 1 from public.student_activity a where a.student_id = student and a.day = d) then
    d := d - 1;
  end if;
  while exists (select 1 from public.student_activity a where a.student_id = student and a.day = d) loop
    n := n + 1;
    d := d - 1;
  end loop;
  return n;
end;
$$;

-- Awards every achievement the student has reached. Computed here so it cannot be faked.
create or replace function public.sync_achievements(student uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  done integer;
  streak integer;
  total_xp integer;
  lvl public.level_code;
  level_total integer;
  level_done integer;
begin
  select count(*) into done from public.progress p where p.student_id = student;
  select coalesce(sum(a.xp), 0) into total_xp from public.student_activity a where a.student_id = student;
  streak := public.current_streak(student);
  select p.level into lvl from public.profiles p where p.id = student;
  select count(*) into level_total from public.lessons l where l.level = lvl;
  select count(*) into level_done from public.progress p join public.lessons l on l.id = p.lesson_id
    where p.student_id = student and l.level = lvl;

  insert into public.student_achievements (student_id, code)
  select student, c from unnest(array[
    case when done >= 1 then 'first_lesson' end,
    case when done >= 5 then 'five_lessons' end,
    case when done >= 10 then 'ten_lessons' end,
    case when level_total > 0 and level_done >= level_total then 'level_done' end,
    case when streak >= 3 then 'streak_3' end,
    case when streak >= 7 then 'streak_7' end,
    case when streak >= 30 then 'streak_30' end,
    case when total_xp >= 100 then 'xp_100' end,
    case when total_xp >= 500 then 'xp_500' end,
    case when total_xp >= 1000 then 'xp_1000' end
  ]) as c
  where c is not null
  on conflict do nothing;
end;
$$;
revoke execute on function public.sync_achievements(uuid) from public, anon, authenticated;

-- Called by the student's own session: marks today as active, adds XP (bounded) and
-- refreshes achievements. Only while the plan is active. Returns the current streak.
create or replace function public.record_activity(gained integer)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  add_xp integer := least(greatest(coalesce(gained, 0), 0), 100);
begin
  if me is null or public.active_plan(me) is null then
    return 0;
  end if;
  insert into public.student_activity (student_id, day, xp)
  values (me, public.school_today(), add_xp)
  on conflict (student_id, day) do update
    set xp = least(public.student_activity.xp + excluded.xp, 5000);
  perform public.sync_achievements(me);
  return public.current_streak(me);
end;
$$;
revoke execute on function public.record_activity(integer), public.current_streak(uuid), public.school_today() from public, anon;
grant execute on function public.record_activity(integer), public.current_streak(uuid), public.school_today() to authenticated;
