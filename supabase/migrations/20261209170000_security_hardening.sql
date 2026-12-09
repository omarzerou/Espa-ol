-- Security review fixes.

-- 1) Students only read lessons of their own level or lower (the app already shows only those;
--    now the API enforces it too, so a student cannot read higher levels' content directly).
create or replace function public.my_level_sort()
returns smallint
language sql stable security definer set search_path = ''
as $$
  select l.sort from public.profiles p join public.levels l on l.code = p.level
  where p.id = (select auth.uid()) and not p.blocked
$$;
revoke execute on function public.my_level_sort() from public, anon;
grant execute on function public.my_level_sort() to authenticated;

drop policy "lessons: read" on public.lessons;
create policy "lessons: read" on public.lessons for select to authenticated
  using (
    (select public.my_role()) in ('superadmin', 'teacher')
    or (
      published
      and (select l.sort from public.levels l where l.code = lessons.level) <= (select public.my_level_sort())
      and (
        min_plan = 'basic' and (select public.active_plan((select auth.uid()))) is not null
        or min_plan = 'pro' and (select public.active_plan((select auth.uid()))) = 'pro'
      )
    )
  );

-- 2) Points (XP) a student can add through the API: at most 50 per call and 600 per day.
--    The app gives at most 40 per practice session and 20 per finished lesson.
create or replace function public.record_activity(gained integer)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  add_xp integer := least(greatest(coalesce(gained, 0), 0), 50);
begin
  if me is null or public.active_plan(me) is null then
    return 0;
  end if;
  insert into public.student_activity (student_id, day, xp)
  values (me, public.school_today(), add_xp)
  on conflict (student_id, day) do update
    set xp = least(public.student_activity.xp + excluded.xp, 600);
  perform public.sync_achievements(me);
  return public.current_streak(me);
end;
$$;
revoke execute on function public.record_activity(integer) from public, anon;
grant execute on function public.record_activity(integer) to authenticated;
