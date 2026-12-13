-- Retention is measured only from newly instrumented meaningful events, in India calendar dates.
-- Suppress all overlapping retention cohorts if any cross-cohort return combination has 1–4 people.
create or replace function public.engine_safe_learning() returns jsonb
language sql stable security definer set search_path = '' as $$
  with settings as (select (now() at time zone 'Asia/Kolkata')::date as today),
  activity as (
    select user_id, (created_at at time zone 'Asia/Kolkata')::date as day
    from public.events
    where name in ('lesson_completed','practice_completed','exercise_completed') and props ? 'operation_id' and user_id is not null
  ),
  recent as (select a.* from activity a, settings s where a.day between s.today - 29 and s.today),
  counts as (
    select count(distinct user_id)::integer as learners, count(*)::integer as actions from recent
  ),
  repeaters as (select count(*)::integer as n from (select user_id from recent group by user_id having count(distinct day) >= 2) q),
  firsts as (select user_id, min(day) as first_day from activity group by user_id),
  flags as (
    select f.user_id,
      case when f.first_day <= s.today - 1 then exists(select 1 from activity a where a.user_id=f.user_id and a.day=f.first_day+1) end as d1,
      case when f.first_day <= s.today - 7 then exists(select 1 from activity a where a.user_id=f.user_id and a.day=f.first_day+7) end as d7,
      case when f.first_day <= s.today - 30 then exists(select 1 from activity a where a.user_id=f.user_id and a.day=f.first_day+30) end as d30
    from firsts f cross join settings s
  ),
  cells as (select d1,d7,d30,count(*)::integer n from flags group by d1,d7,d30),
  protected as (select coalesce(bool_and(n >= 5),false) as ok from cells),
  cohorts as (
    select count(*) filter(where d1 is not null)::integer n1, count(*) filter(where d1)::integer r1,
           count(*) filter(where d7 is not null)::integer n7, count(*) filter(where d7)::integer r7,
           count(*) filter(where d30 is not null)::integer n30, count(*) filter(where d30)::integer r30
    from flags
  )
  select jsonb_build_object(
    'window_days',30,'classification','unclassified_demo',
    'learners_active',case when c.learners>=5 and (c.actions=c.learners or c.actions-c.learners>=5) and (r.n=0 or r.n>=5) and (c.learners=r.n or c.learners-r.n>=5) then c.learners else null end,
    'meaningful_actions',case when c.learners>=5 and (c.actions=c.learners or c.actions-c.learners>=5) and (r.n=0 or r.n>=5) and (c.learners=r.n or c.learners-r.n>=5) then c.actions else null end,
    'repeat_learners',case when c.learners>=5 and (c.actions=c.learners or c.actions-c.learners>=5) and (r.n=0 or r.n>=5) and (c.learners=r.n or c.learners-r.n>=5) then r.n else null end,
    'retention',jsonb_build_object(
      'd1',case when p.ok and k.n1>=5 then jsonb_build_object('eligible',k.n1,'returned',k.r1) else null end,
      'd7',case when p.ok and k.n7>=5 then jsonb_build_object('eligible',k.n7,'returned',k.r7) else null end,
      'd30',case when p.ok and k.n30>=5 then jsonb_build_object('eligible',k.n30,'returned',k.r30) else null end)
  ) from counts c cross join repeaters r cross join protected p cross join cohorts k;
$$;
revoke all on function public.engine_safe_learning() from public, anon, authenticated;
grant execute on function public.engine_safe_learning() to service_role;
