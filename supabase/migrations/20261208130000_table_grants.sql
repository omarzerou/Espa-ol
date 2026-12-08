-- This project does not grant table access to the API roles by default, so grant it explicitly.
-- RLS policies (previous migration) still decide which rows each role can see or change.

grant usage on schema public to anon, authenticated, service_role;

grant select on public.levels, public.app_settings to anon;

grant select on public.profiles, public.subscriptions, public.payments, public.levels, public.lessons,
  public.progress, public.live_classes, public.activity_log, public.app_settings to authenticated;
grant update (full_name, locale, role, level, teacher_id, blocked) on public.profiles to authenticated;
grant insert, update, delete on public.subscriptions, public.payments, public.lessons,
  public.live_classes, public.levels to authenticated;
grant insert, delete on public.progress to authenticated;
grant update (value, updated_at, updated_by) on public.app_settings to authenticated;

grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
