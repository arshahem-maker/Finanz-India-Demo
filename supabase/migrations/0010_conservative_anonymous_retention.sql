-- Only abandoned, never-onboarded anonymous accounts with no recorded activity are eligible.
-- Do not infer inactivity of an existing learner from sign-in timestamps alone.
create or replace function public.cleanup_stale_anonymous_users() returns integer
language plpgsql security definer set search_path = '' as $$
declare deleted_count integer;
begin
  delete from auth.users u
  where u.is_anonymous = true
    and coalesce(u.last_sign_in_at, u.created_at) < now() - interval '90 days'
    and not exists (select 1 from public.profiles p where p.id = u.id and p.onboarded_at is not null)
    and not exists (select 1 from public.lesson_progress lp where lp.user_id = u.id)
    and not exists (select 1 from public.events e where e.user_id = u.id)
    and not exists (select 1 from public.consents c where c.user_id = u.id)
    and not exists (select 1 from public.leads l where l.user_id = u.id);
  get diagnostics deleted_count = row_count;
  return deleted_count;
end $$;
revoke all on function public.cleanup_stale_anonymous_users() from public, anon, authenticated;
grant execute on function public.cleanup_stale_anonymous_users() to service_role;
