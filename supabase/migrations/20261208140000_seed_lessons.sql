-- Placeholder lessons for the two levels that are open (A1, A2). Titles are generic until Sara
-- sends the real syllabus; video_url stays null until the videos are recorded.
insert into public.lessons (level, sort, title)
select l.level, n, jsonb_build_object('ar', 'الدرس ' || n, 'es', 'Lección ' || n)
from (values ('A1'::public.level_code), ('A2'::public.level_code)) as l(level),
     generate_series(1, 10) as n;

-- Students may undo "completed" on their own lessons while their plan is active.
create policy "progress: delete own while active" on public.progress for delete to authenticated
  using (student_id = (select auth.uid()) and (select public.active_plan((select auth.uid()))) is not null);
