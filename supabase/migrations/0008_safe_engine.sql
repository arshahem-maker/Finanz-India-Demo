-- Counts only events created under the new completion contract. Historical events have no reliable traffic class.
create or replace function public.engine_safe_learning() returns jsonb
language sql stable security definer set search_path = '' as $$
  with counts as (
    select count(distinct user_id)::integer as learners, count(*)::integer as completions
    from public.events
    where name in ('lesson_completed', 'practice_completed', 'exercise_completed') and (created_at at time zone 'Asia/Kolkata')::date >= (now() at time zone 'Asia/Kolkata')::date - 29
      and props ? 'operation_id' and user_id is not null
  )
  select jsonb_build_object(
    'window_days', 30,
    'classification', 'unclassified_demo',
    'learners_active', case when learners >= 5 and (completions = learners or completions - learners >= 5) then learners else null end,
    'meaningful_actions', case when learners >= 5 and (completions = learners or completions - learners >= 5) then completions else null end
  ) from counts;
$$;
revoke all on function public.engine_safe_learning() from public, anon, authenticated;
grant execute on function public.engine_safe_learning() to service_role;
