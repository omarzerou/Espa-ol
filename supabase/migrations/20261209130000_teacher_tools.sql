-- Teacher and follow-up tools: phone for WhatsApp, private teacher notes per student,
-- live classes only for the teacher's own group.

-- Phone with country code, digits only (used for wa.me links). Editable by its owner and the
-- superadmin; the profile guard does not protect it.
alter table public.profiles add column phone text check (phone is null or phone ~ '^\d{8,15}$');
grant update (phone) on public.profiles to authenticated;

-- Private notes of a teacher about one of her students. The student never sees them.
create table public.teacher_notes (
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  body text not null default '' check (char_length(body) <= 4000),
  updated_at timestamptz not null default now(),
  primary key (teacher_id, student_id)
);
alter table public.teacher_notes enable row level security;
create policy "teacher notes: own about own students" on public.teacher_notes for all to authenticated
  using (teacher_id = (select auth.uid()) and (select public.is_teacher_of(student_id)))
  with check (teacher_id = (select auth.uid()) and (select public.is_teacher_of(student_id)));
create policy "teacher notes: superadmin reads" on public.teacher_notes for select to authenticated
  using ((select public.is_superadmin()));
grant select, insert, update, delete on public.teacher_notes to authenticated;
grant all on public.teacher_notes to service_role;

-- A live class can be open to every Pro student of the level (default) or only to the
-- teacher's own students (her group).
alter table public.live_classes add column only_my_students boolean not null default false;

drop policy "live: pro students read their level" on public.live_classes;
create policy "live: pro students read their level" on public.live_classes for select to authenticated
  using (
    (select public.active_plan((select auth.uid()))) = 'pro'
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and p.level = live_classes.level
        and (not live_classes.only_my_students or p.teacher_id = live_classes.teacher_id)
    )
  );
