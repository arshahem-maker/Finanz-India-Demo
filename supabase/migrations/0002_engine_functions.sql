-- Aggregate-only, PII-free engine metrics for /engine. Safe to expose to anon.
create or replace function public.engine_overview(p_days integer default 30)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with
  w as (
    select d as days, now() - make_interval(days => d) as since
    from (select greatest(1, least(coalesce(p_days, 30), 90))::int as d) x
  ),
  ranks(status, rnk) as (
    values ('created', 1), ('handed_off', 2), ('kyc_started', 3), ('account_opened', 4), ('activated', 5)
  ),
  win_leads as (
    select l.* from public.leads l, w where l.created_at >= w.since
  ),
  lead_rank as (
    select wl.id, wl.partner_id,
           greatest(coalesce(max(re.rnk), 0), coalesce(max(rs.rnk), 0)) as max_rank
    from win_leads wl
    left join public.lead_events e on e.lead_id = wl.id
    left join ranks re on re.status = e.to_status
    left join ranks rs on rs.status = wl.status
    group by wl.id, wl.partner_id
  ),
  qualified as (
    select count(distinct q.u)::int as n
    from (
      select ev.user_id as u
      from public.events ev, w
      where ev.name = 'path_completed'
        and ev.created_at >= w.since
        and ev.props ->> 'path_id' in (select o.path_id from public.offers o where o.active)
      union
      select wl.user_id from win_leads wl
    ) q
    where q.u is not null
  ),
  ready as (
    select count(distinct ev.user_id)::int as n
    from public.events ev, w
    where ev.name = 'readiness_reached'
      and ev.created_at >= w.since
      and (ev.props ->> 'pct') ~ '^[0-9]{1,3}$'
      and (ev.props ->> 'pct')::int >= 80
  ),
  aud as (
    select pr.stage, pr.goal, pr.income_band
    from public.profiles pr, w
    where pr.onboarded_at is not null and pr.onboarded_at >= w.since
  ),
  aud_stage as (
    select jsonb_object_agg(k, case when n between 1 and 4 then -1 else n end) as j
    from (select k, (select count(*) from aud where aud.stage = k)::int as n
          from unnest(array['student', 'first_job', 'experienced', 'self_employed']) as k) s
  ),
  aud_goal as (
    select jsonb_object_agg(k, case when n between 1 and 4 then -1 else n end) as j
    from (select k, (select count(*) from aud where aud.goal = k)::int as n
          from unnest(array['first_sip', 'emergency_fund', 'credit_score', 'payday_gap', 'salary_slip']) as k) s
  ),
  aud_income as (
    select jsonb_object_agg(k, case when n between 1 and 4 then -1 else n end) as j
    from (select k, (select count(*) from aud where aud.income_band = k)::int as n
          from unnest(array['lt_25k', '25k_50k', '50k_1l', 'gt_1l', 'undisclosed']) as k) s
  ),
  by_partner as (
    select coalesce(jsonb_agg(jsonb_build_object(
             'partner_id', pa.id,
             'name', pa.name,
             'category', pa.category,
             'payout_event', pa.payout_event,
             'leads', coalesce(x.leads, 0),
             'account_opened', coalesce(x.opened, 0),
             'activated', coalesce(x.activated, 0),
             'payable', case when pa.payout_event = 'activated' then coalesce(x.activated, 0)
                             else coalesce(x.opened, 0) end,
             'cpa_inr', pa.cpa_inr,
             'est_revenue_inr', pa.cpa_inr * case when pa.payout_event = 'activated' then coalesce(x.activated, 0)
                                                  else coalesce(x.opened, 0) end
           ) order by pa.id), '[]'::jsonb) as j
    from public.partners pa
    left join (
      select partner_id,
             count(*)::int as leads,
             (count(*) filter (where max_rank >= 4))::int as opened,
             (count(*) filter (where max_rank >= 5))::int as activated
      from lead_rank group by partner_id
    ) x on x.partner_id = pa.id
    where pa.active
  ),
  top as (
    select coalesce(jsonb_agg(jsonb_build_object('lesson_id', t.lesson_id, 'completions', t.n)
                              order by t.n desc, t.lesson_id), '[]'::jsonb) as j
    from (
      select lp.lesson_id, count(*)::int as n
      from public.lesson_progress lp, w
      where lp.completed_at >= w.since
      group by lp.lesson_id
      order by n desc, lp.lesson_id
      limit 5
    ) t
  ),
  cal as (
    select g::date as day
    from w, generate_series(
      (now() at time zone 'Asia/Kolkata')::date - (w.days - 1),
      (now() at time zone 'Asia/Kolkata')::date,
      interval '1 day') as g
  ),
  d_learn as (
    select (coalesce(lp.completed_at, lp.started_at) at time zone 'Asia/Kolkata')::date as day,
           count(distinct lp.user_id)::int as n
    from public.lesson_progress lp, w
    where coalesce(lp.completed_at, lp.started_at) >= w.since
    group by 1
  ),
  d_leads as (
    select (wl.created_at at time zone 'Asia/Kolkata')::date as day, count(*)::int as n
    from win_leads wl group by 1
  ),
  d_act as (
    select (e.created_at at time zone 'Asia/Kolkata')::date as day, count(distinct e.lead_id)::int as n
    from public.lead_events e, w
    where e.to_status = 'activated' and e.created_at >= w.since
    group by 1
  ),
  daily as (
    select coalesce(jsonb_agg(jsonb_build_object(
             'day', to_char(cal.day, 'YYYY-MM-DD'),
             'learners', coalesce(dl.n, 0),
             'leads', coalesce(dd.n, 0),
             'activated', coalesce(da.n, 0)) order by cal.day), '[]'::jsonb) as j
    from cal
    left join d_learn dl on dl.day = cal.day
    left join d_leads dd on dd.day = cal.day
    left join d_act da on da.day = cal.day
  ),
  recent as (
    select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]'::jsonb) as j
    from (
      select l.ref_code, l.partner_id, l.status,
             case when (l.qualification ->> 'readiness') ~ '^[0-9]{1,3}$'
                  then (l.qualification ->> 'readiness')::int end as readiness,
             coalesce(c.granted, false) as consented,
             l.created_at
      from public.leads l
      left join public.consents c on c.id = l.consent_id
      order by l.created_at desc
      limit 20
    ) r
  )
  select jsonb_build_object(
    'generated_at', now(),
    'window_days', (select days from w),
    'learners_active', (select count(distinct lp.user_id)::int from public.lesson_progress lp, w
                        where coalesce(lp.completed_at, lp.started_at) >= w.since),
    'lessons_completed', (select count(*)::int from public.lesson_progress lp, w where lp.completed_at >= w.since),
    'avg_quiz_accuracy', (select coalesce(round(avg(case when qa.is_correct then 1.0 else 0.0 end), 4), 0)
                          from public.quiz_answers qa, w
                          where qa.is_correct is not null and qa.created_at >= w.since),
    'ready_for_investing', (select case when n between 1 and 4 then -1 else n end from ready),
    'funnel', (select jsonb_build_object(
                 'qualified', (select n from qualified),
                 'created', count(*)::int,
                 'handed_off', (count(*) filter (where max_rank >= 2))::int,
                 'kyc_started', (count(*) filter (where max_rank >= 3))::int,
                 'account_opened', (count(*) filter (where max_rank >= 4))::int,
                 'activated', (count(*) filter (where max_rank >= 5))::int)
               from lead_rank),
    'by_partner', (select j from by_partner),
    'est_revenue_inr', (select coalesce(sum((b ->> 'est_revenue_inr')::int), 0)
                        from by_partner, jsonb_array_elements(by_partner.j) as b),
    'audience', jsonb_build_object(
                  'stage', (select j from aud_stage),
                  'goal', (select j from aud_goal),
                  'income', (select j from aud_income)),
    'top_lessons', (select j from top),
    'daily', (select j from daily),
    'recent_leads', (select j from recent)
  );
$$;

revoke all on function public.engine_overview(integer) from public;
grant execute on function public.engine_overview(integer) to anon, authenticated, service_role;

-- Deletes anonymous users idle for 30+ days (rows cascade). Service role only.
create or replace function public.cleanup_stale_anonymous_users()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  delete from auth.users u
  where u.is_anonymous is true
    and coalesce(u.last_sign_in_at, u.created_at) < now() - interval '30 days';
  get diagnostics n = row_count;
  return n;
end
$$;

revoke all on function public.cleanup_stale_anonymous_users() from public, anon, authenticated;
grant execute on function public.cleanup_stale_anonymous_users() to service_role;
