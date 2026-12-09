-- Fixes from the second security pass (Cloudflare security-audit skill).

-- 1) Live class links: the database itself only accepts meeting links on the allowed hosts
--    (same list as src/config/live.ts ALLOWED_MEETING_HOSTS; update both when adding one),
--    so a teacher cannot store another site by writing to the API directly.
alter table public.live_classes
  add constraint live_classes_meet_url_allowed
    check (meet_url is null or meet_url ~ '^https://(meet\.google\.com|meet\.jit\.si)/[A-Za-z0-9._~/?=&%-]*$'),
  add constraint live_classes_title_length check (char_length(title) between 1 and 120);

-- 2) A student can only mark as done a lesson she is allowed to open (RLS on lessons applies
--    inside the subquery: published, her level or lower, her plan).
drop policy "progress: write own while active" on public.progress;
create policy "progress: write own while active" on public.progress for insert to authenticated
  with check (
    student_id = (select auth.uid())
    and (select public.active_plan((select auth.uid()))) is not null
    and exists (select 1 from public.lessons l where l.id = lesson_id)
  );

-- 3) Login throttling counts attempts by email + IP.
create index if not exists activity_log_attempt_idx on public.activity_log (action, email, ip, created_at desc);
create index if not exists activity_log_ip_idx on public.activity_log (action, ip, created_at desc);
