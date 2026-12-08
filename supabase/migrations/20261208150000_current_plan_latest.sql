-- When plans overlap, the current plan is the one that started most recently (a change from
-- Pro to Basic must take effect at once), not the "best" one.
create or replace function public.active_plan(student uuid)
returns public.plan_type
language sql stable security definer set search_path = ''
as $$
  select s.plan from public.subscriptions s
  join public.profiles p on p.id = s.student_id
  where s.student_id = student and not p.blocked
    and s.starts_at <= now() and s.expires_at > now()
  order by s.starts_at desc, s.created_at desc
  limit 1
$$;
