-- The lesson guard called my_role(), which the service role may not execute. Run it as its owner
-- and skip the check for trusted server roles.
create or replace function public.guard_lesson_update()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if current_user not in ('service_role', 'postgres', 'supabase_admin')
     and public.my_role() = 'teacher'
     and (new.level, new.title, new.sort, new.video_url, new.unit_id, new.published, new.min_plan, new.video_kind)
         is distinct from
         (old.level, old.title, old.sort, old.video_url, old.unit_id, old.published, old.min_plan, old.video_kind) then
    raise exception 'teachers can only edit lesson content' using errcode = '42501';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
