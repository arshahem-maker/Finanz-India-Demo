-- Each onboarding action and its welcome reward are committed exactly once.
alter table public.profiles add column acquisition_source text check (acquisition_source in ('direct','campus','community'));
create table public.onboarding_operations (
  user_id uuid not null references auth.users(id) on delete cascade,
  action_id text not null,
  request jsonb not null,
  response jsonb not null,
  created_at timestamptz not null default now(),
  primary key(user_id, action_id)
);
alter table public.onboarding_operations enable row level security;
revoke all on public.onboarding_operations from public, anon, authenticated;
create or replace function public.complete_onboarding_atomic(p_user uuid, p_action text, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s public.user_stats%rowtype; profile public.profiles%rowtype; previous public.onboarding_operations%rowtype; result jsonb; reward integer;
begin
  select * into s from public.user_stats where user_id = p_user for update;
  if not found then raise exception 'missing_user'; end if;
  select * into previous from public.onboarding_operations where user_id = p_user and action_id = p_action;
  if found then
    if previous.request <> p_answers then raise exception 'action payload mismatch'; end if;
    return previous.response;
  end if;
  select * into profile from public.profiles where id = p_user for update;
  if not found then raise exception 'missing_profile'; end if;
  reward := case when profile.onboarded_at is null then 20 else 0 end;
  update public.profiles set stage = p_answers->>'stage', goal = p_answers->>'goal',
    income_band = p_answers->>'incomeBand', display_name = p_answers->>'name',
    payday = (p_answers->>'payday')::smallint, is_adult = true,
    onboarded_at = coalesce(profile.onboarded_at, (p_answers->>'onboardedAt')::timestamptz),
    acquisition_source = coalesce(profile.acquisition_source, p_answers->>'acquisitionSource', 'direct')
    where id = p_user;
  update public.user_stats set kiwis = s.kiwis + reward where user_id = p_user;
  if reward > 0 then
    insert into public.events(user_id,name,props) values (p_user,'onboarding_completed',jsonb_build_object('source',coalesce(p_answers->>'acquisitionSource','direct'),'action_id',p_action));
  end if;
  result := jsonb_build_object('kiwis',s.kiwis + reward,'hearts',s.hearts);
  insert into public.onboarding_operations(user_id,action_id,request,response) values (p_user,p_action,p_answers,result);
  return result;
end $$;
revoke all on function public.complete_onboarding_atomic(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.complete_onboarding_atomic(uuid, text, jsonb) to service_role;
