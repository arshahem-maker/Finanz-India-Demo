-- Only an allowlisted completion marker is stored. Salary and expense values are never sent.
create table public.exercise_operations (
  user_id uuid not null references auth.users(id) on delete cascade,
  operation_id uuid not null,
  exercise_id text not null,
  created_at timestamptz not null default now(),
  primary key(user_id, operation_id)
);
alter table public.exercise_operations enable row level security;
revoke all on public.exercise_operations from public, anon, authenticated;
create or replace function public.record_exercise_atomic(p_user uuid, p_operation uuid, p_exercise text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare existing text; total integer;
begin
  if p_exercise <> 'payday-rehearsal-v1' then raise exception 'unknown_exercise'; end if;
  perform 1 from public.user_stats where user_id = p_user for update;
  if not found then raise exception 'missing_user'; end if;
  select exercise_id into existing from public.exercise_operations where user_id = p_user and operation_id = p_operation;
  if found then
    if existing <> p_exercise then raise exception 'operation payload mismatch'; end if;
    return true;
  end if;
  select count(*) into total from public.exercise_operations where user_id = p_user and created_at >= now() - interval '1 day';
  if total >= 30 then raise exception 'rate_limited'; end if;
  insert into public.exercise_operations(user_id,operation_id,exercise_id) values (p_user,p_operation,p_exercise);
  insert into public.events(user_id,name,props) values (p_user,'exercise_completed',jsonb_build_object('operation_id',p_operation,'exercise_id',p_exercise));
  return true;
end $$;
revoke all on function public.record_exercise_atomic(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.record_exercise_atomic(uuid, uuid, text) to service_role;
