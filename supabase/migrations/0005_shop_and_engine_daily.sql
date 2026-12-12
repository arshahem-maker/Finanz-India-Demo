-- Kiwi shop ownership and the engine's daily series.
-- Shop purchases are written and read by server routes with the admin client, after the session check.
-- No client role can read or write this table directly.
create table public.shop_purchases (
  user_id     uuid not null references auth.users(id) on delete cascade,
  item_id     text not null check (item_id in ('theme-saffron', 'theme-teal', 'frame-gold', 'frame-leaf')),
  kiwis_spent integer not null check (kiwis_spent > 0),
  bought_at   timestamptz not null default now(),
  primary key (user_id, item_id)
);

alter table public.shop_purchases enable row level security;
revoke all on public.shop_purchases from anon, authenticated;

-- Aggregate-only daily series for /engine (IST days). Counts under 5 are returned as -1 (shown as "<5").
create or replace function public.engine_daily(p_days integer default 14)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with
  w as (
    select greatest(1, least(coalesce(p_days, 14), 90))::int as d
  ),
  days as (
    select (date_trunc('day', now() at time zone 'Asia/Kolkata') - make_interval(days => g))::date as day
    from w, generate_series(0, (select d from w) - 1) g
  ),
  per_day as (
    select
      (l.created_at at time zone 'Asia/Kolkata')::date as day,
      count(*)::int as leads,
      count(*) filter (where l.status = 'activated')::int as activated
    from public.leads l
    where l.created_at >= now() - make_interval(days => (select d from w))
    group by 1
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'day', to_char(days.day, 'YYYY-MM-DD'),
        'leads', case when coalesce(p.leads, 0) between 1 and 4 then -1 else coalesce(p.leads, 0) end,
        'activated', case when coalesce(p.activated, 0) between 1 and 4 then -1 else coalesce(p.activated, 0) end
      )
      order by days.day
    ),
    '[]'::jsonb
  )
  from days
  left join per_day p on p.day = days.day;
$$;

revoke all on function public.engine_daily(integer) from public;
grant execute on function public.engine_daily(integer) to anon, authenticated, service_role;
