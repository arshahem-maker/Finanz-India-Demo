-- Practice answers are validated by the route and committed with the heart update and activity event.
create table public.practice_operations (
  user_id uuid not null references auth.users(id) on delete cascade,
  operation_id uuid not null,
  request jsonb not null,
  response jsonb not null,
  created_at timestamptz not null default now(),
  primary key(user_id, operation_id)
);
alter table public.practice_operations enable row level security;
revoke all on public.practice_operations from public, anon, authenticated;
create or replace function public.complete_practice_atomic(p_user uuid, p_operation uuid, p_correct integer, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s public.user_stats%rowtype; previous public.practice_operations%rowtype; new_hearts integer; ticks integer; refill timestamptz; response jsonb; request_data jsonb;
begin
  select * into s from public.user_stats where user_id = p_user for update;
  if not found then raise exception 'missing_user'; end if;
  request_data := jsonb_build_object('answers',p_answers,'correct',p_correct);
  select * into previous from public.practice_operations where user_id = p_user and operation_id = p_operation;
  if found then
    if previous.request <> request_data then raise exception 'operation payload mismatch'; end if;
    return previous.response;
  end if;
  if jsonb_array_length(p_answers) < 1 or jsonb_array_length(p_answers) > 3 or p_correct < 0 or p_correct > jsonb_array_length(p_answers) then raise exception 'invalid_practice'; end if;
  if exists (select 1 from jsonb_array_elements(p_answers) a where not exists
    (select 1 from public.lesson_progress lp where lp.user_id = p_user and lp.lesson_id = a->>'lessonId' and lp.status = 'completed')) then raise exception 'not_completed'; end if;
  new_hearts := s.hearts; refill := s.hearts_refill_at;
  if new_hearts >= 5 then refill := null;
  elsif refill is not null and refill <= now() then
    ticks := 1 + floor(extract(epoch from (now() - refill)) / 1800)::integer;
    new_hearts := least(5, new_hearts + ticks);
    if new_hearts >= 5 then refill := null; else refill := refill + ticks * interval '30 minutes'; end if;
  end if;
  new_hearts := least(5, new_hearts + p_correct);
  if new_hearts >= 5 then refill := null; else refill := coalesce(refill, now() + interval '30 minutes'); end if;
  update public.user_stats set hearts = new_hearts, hearts_refill_at = refill where user_id = p_user;
  insert into public.events(user_id,name,props) values (p_user,'practice_completed',jsonb_build_object('operation_id',p_operation));
  response := jsonb_build_object('stats',jsonb_build_object('kiwis',s.kiwis,'hearts',new_hearts),'correct',p_correct,'total',jsonb_array_length(p_answers));
  insert into public.practice_operations(user_id,operation_id,request,response) values (p_user,p_operation,request_data,response);
  return response;
end $$;
revoke all on function public.complete_practice_atomic(uuid, uuid, integer, jsonb) from public, anon, authenticated;
grant execute on function public.complete_practice_atomic(uuid, uuid, integer, jsonb) to service_role;
