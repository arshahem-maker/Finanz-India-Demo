-- gen_random_uuid() is built into Postgres 13+, so no extension is needed.

-- Helpers
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- PROFILES -------------------------------------------------------------
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text check (display_name is null or char_length(display_name) between 1 and 40),
  stage         text check (stage in ('student','first_job','experienced','self_employed')),
  goal          text check (goal in ('first_sip','emergency_fund','credit_score','payday_gap','salary_slip')),
  income_band   text check (income_band in ('lt_25k','25k_50k','50k_1l','gt_1l','undisclosed')),
  is_adult      boolean not null default false,
  payday        smallint check (payday between 1 and 31),
  onboarded_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- GAMIFICATION STATS ------------------------------------------------------
create table public.user_stats (
  user_id         uuid primary key references auth.users(id) on delete cascade,
  kiwis           integer  not null default 0 check (kiwis >= 0),
  xp              integer  not null default 0 check (xp >= 0),
  hearts          smallint not null default 5 check (hearts between 0 and 5),
  hearts_refill_at timestamptz,
  streak_count    integer  not null default 0 check (streak_count >= 0),
  streak_best     integer  not null default 0 check (streak_best >= 0),
  streak_freezes  smallint not null default 1 check (streak_freezes between 0 and 3),
  last_active_on  date,                       -- IST calendar date
  badges          text[]   not null default '{}',
  updated_at      timestamptz not null default now()
);
create trigger trg_stats_updated before update on public.user_stats
  for each row execute function public.set_updated_at();

-- Auto-create rows for every new auth user (including anonymous)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  insert into public.user_stats (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- LEARNING --------------------------------------------------------------
create table public.lesson_progress (
  user_id       uuid not null references auth.users(id) on delete cascade,
  lesson_id     text not null check (char_length(lesson_id) <= 64),
  status        text not null check (status in ('started','completed')),
  best_score    numeric(5,2) check (best_score between 0 and 100),
  attempts      integer not null default 1 check (attempts >= 1),
  kiwis_earned  integer not null default 0 check (kiwis_earned >= 0),
  started_at    timestamptz not null default now(),
  completed_at  timestamptz,
  primary key (user_id, lesson_id)
);
create index on public.lesson_progress (completed_at);

create table public.quiz_answers (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  lesson_id    text not null,
  question_id  text not null,
  choice_id    text not null,
  is_correct   boolean,                 -- null for polls/surveys
  created_at   timestamptz not null default now()
);
create index on public.quiz_answers (lesson_id, question_id);

-- PARTNERS & OFFERS (public, fictional demo partners) ---------------------
create table public.partners (
  id            text primary key,                         -- e.g. 'peepal-invest'
  name          text not null,
  category      text not null check (category in ('investing','credit_card')),
  legal_name    text not null,
  reg_label     text not null,                            -- e.g. 'SEBI Reg. No.'
  reg_number    text not null,                            -- clearly fictional, e.g. 'INZ000DEMO01'
  brand_color   text not null,
  cpa_inr       integer not null check (cpa_inr >= 0),    -- assumption, shown in /engine
  payout_event  text not null check (payout_event in ('activated','account_opened','card_approved')),
  is_fictional  boolean not null default true,
  active        boolean not null default true
);

create table public.offers (
  id            text primary key,                         -- e.g. 'peepal-first-sip'
  partner_id    text not null references public.partners(id),
  product       text not null check (product in ('investing','credit_card')),
  path_id       text not null,                            -- learning path that qualifies for it
  active        boolean not null default true,
  sort          smallint not null default 0
);

-- CONSENTS (append-only, DPDP) ---------------------------------------------
create table public.consents (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  purpose         text not null check (purpose in ('partner_share','nudges','product_analytics')),
  partner_id      text references public.partners(id),
  granted         boolean not null,
  fields          text[] not null default '{}',           -- e.g. {'name','mobile'}
  notice_version  text not null,                          -- e.g. 'in-2026-12-v1'
  created_at      timestamptz not null default now()
);
create index on public.consents (user_id, created_at desc);

-- LEADS ---------------------------------------------------------------------
create table public.leads (
  id             uuid primary key default gen_random_uuid(),
  ref_code       text not null unique check (ref_code ~ '^FZ-[A-Z0-9]{8}$'),
  user_id        uuid not null references auth.users(id) on delete cascade,
  offer_id       text not null references public.offers(id),
  partner_id     text not null references public.partners(id),
  status         text not null check (status in
                   ('created','handed_off','kyc_started','account_opened','activated','abandoned','rejected')),
  qualification  jsonb not null default '{}'::jsonb,      -- {lessons_done, path_score, readiness, intent}
  consent_id     uuid references public.consents(id),
  shared_fields  text[] not null default '{}',            -- names only; never values
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index on public.leads (partner_id, status);
create index on public.leads (created_at);
create trigger trg_leads_updated before update on public.leads
  for each row execute function public.set_updated_at();

create table public.lead_events (
  id           bigint generated always as identity primary key,
  lead_id      uuid not null references public.leads(id) on delete cascade,
  from_status  text,
  to_status    text not null,
  source       text not null check (source in ('app','partner_postback','simulator','system')),
  meta         jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);
create index on public.lead_events (lead_id, created_at);

-- NUDGES (simulated WhatsApp / calendar) ------------------------------------
create table public.nudges (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  kind           text not null check (kind in ('sip_day','streak','kyc_resume','payday')),
  channel        text not null check (channel in ('whatsapp_sim','calendar','in_app')),
  scheduled_for  timestamptz,
  status         text not null default 'scheduled' check (status in ('scheduled','sent_sim','cancelled')),
  created_at     timestamptz not null default now()
);

-- FIRST-PARTY ANALYTICS -------------------------------------------------------
create table public.events (
  id          bigint generated always as identity primary key,
  user_id     uuid references auth.users(id) on delete cascade,
  name        text not null check (char_length(name) <= 64),
  props       jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index on public.events (name, created_at);

-- AI usage limiter ----------------------------------------------------------
create table public.ai_usage (
  user_id  uuid not null references auth.users(id) on delete cascade,
  day      date not null,
  count    integer not null default 0 check (count >= 0),
  primary key (user_id, day)
);

-- Indexes on foreign keys (Supabase advisor: unindexed_foreign_keys; leads.user_id also backs RLS)
create index on public.quiz_answers (user_id);
create index on public.offers (partner_id);
create index on public.consents (partner_id);
create index on public.leads (user_id);
create index on public.leads (offer_id);
create index on public.leads (consent_id);
create index on public.nudges (user_id);
create index on public.events (user_id);

-- Explicit table grants. Supabase usually grants these by default, but stating them keeps
-- client reads working on projects where public tables aren't exposed automatically.
-- RLS below still decides which rows each role can see.
grant select on public.profiles, public.user_stats, public.lesson_progress, public.quiz_answers,
                public.consents, public.leads, public.lead_events, public.nudges to authenticated;
grant select on public.partners, public.offers to anon, authenticated;
revoke all on public.events, public.ai_usage from anon, authenticated;

-- RLS -----------------------------------------------------------------------
alter table public.profiles        enable row level security;
alter table public.user_stats      enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_answers    enable row level security;
alter table public.partners        enable row level security;
alter table public.offers          enable row level security;
alter table public.consents        enable row level security;
alter table public.leads           enable row level security;
alter table public.lead_events     enable row level security;
alter table public.nudges          enable row level security;
alter table public.events          enable row level security;
alter table public.ai_usage        enable row level security;

create policy profiles_select_own on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy stats_select_own on public.user_stats for select to authenticated
  using (user_id = (select auth.uid()));
create policy progress_select_own on public.lesson_progress for select to authenticated
  using (user_id = (select auth.uid()));
create policy answers_select_own on public.quiz_answers for select to authenticated
  using (user_id = (select auth.uid()));
create policy consents_select_own on public.consents for select to authenticated
  using (user_id = (select auth.uid()));
create policy leads_select_own on public.leads for select to authenticated
  using (user_id = (select auth.uid()));
create policy lead_events_select_own on public.lead_events for select to authenticated
  using (exists (select 1 from public.leads l where l.id = lead_id and l.user_id = (select auth.uid())));
create policy nudges_select_own on public.nudges for select to authenticated
  using (user_id = (select auth.uid()));
create policy partners_public_read on public.partners for select to anon, authenticated
  using (active);
create policy offers_public_read on public.offers for select to anon, authenticated
  using (active);
-- events and ai_usage: no client policies at all (server only).
