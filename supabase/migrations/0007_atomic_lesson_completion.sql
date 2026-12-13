-- Server-validated completion writes are committed together and can be retried safely.
alter table public.lesson_progress add column first_score numeric(5,2) check (first_score between 0 and 100);
alter table public.lesson_progress add column latest_score numeric(5,2) check (latest_score between 0 and 100);
create table public.lesson_completion_operations (
  user_id uuid not null references auth.users(id) on delete cascade,
  operation_id uuid not null,
  response jsonb not null,
  request jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, operation_id)
);
alter table public.lesson_completion_operations enable row level security;
revoke all on public.lesson_completion_operations from anon, authenticated;

create table public.lesson_checklist_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  checklist_id text not null,
  content_version integer not null,
  item_id text not null,
  status text not null check (status in ('reviewed','skipped','not_applicable')),
  updated_at timestamptz not null default now(),
  primary key(user_id, lesson_id, checklist_id, content_version, item_id)
);
alter table public.lesson_checklist_items enable row level security;
revoke all on public.lesson_checklist_items from anon, authenticated;

create or replace function public.complete_lesson_atomic(
  p_user uuid, p_operation uuid, p_lesson text, p_path text, p_path_lessons text[],
  p_score numeric, p_correct integer, p_total integer, p_wrong integer, p_answers jsonb, p_checklists jsonb, p_polls jsonb
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s public.user_stats%rowtype;
  previous public.lesson_progress%rowtype;
  result jsonb;
  is_first boolean;
  reward integer;
  earned_xp integer;
  new_hearts integer;
  next_refill timestamptz;
  ticks integer;
  today date := (now() at time zone 'Asia/Kolkata')::date;
  new_streak integer;
  new_freezes integer;
  new_best integer;
  best numeric;
  request_data jsonb := jsonb_build_object('lesson', p_lesson, 'path', p_path, 'path_lessons', p_path_lessons, 'score', p_score, 'correct', p_correct, 'total', p_total, 'wrong', p_wrong, 'answers', p_answers, 'checklists', p_checklists, 'polls', p_polls);
  saved_request jsonb;
begin
  select * into s from public.user_stats where user_id = p_user for update;
  if not found then raise exception 'missing user stats'; end if;
  select response, request into result, saved_request from public.lesson_completion_operations where user_id = p_user and operation_id = p_operation;
  if found then
    if saved_request <> request_data then raise exception 'operation payload mismatch'; end if;
    return result;
  end if;
  select * into previous from public.lesson_progress where user_id = p_user and lesson_id = p_lesson;
  is_first := not found or previous.status <> 'completed';
  reward := case when is_first then 10 + p_correct * 5 + case when p_total > 0 and p_correct = p_total then 5 else 0 end else 0 end;
  earned_xp := case when is_first then reward else 2 end;
  new_hearts := s.hearts;
  next_refill := s.hearts_refill_at;
  if new_hearts >= 5 then next_refill := null;
  elsif next_refill is not null and next_refill <= now() then
    ticks := 1 + floor(extract(epoch from (now() - next_refill)) / 1800)::integer;
    new_hearts := least(5, new_hearts + ticks);
    if new_hearts >= 5 then next_refill := null; else next_refill := next_refill + ticks * interval '30 minutes'; end if;
  end if;
  if p_wrong > 0 then
    new_hearts := greatest(0, new_hearts - p_wrong);
    next_refill := coalesce(next_refill, now() + interval '30 minutes');
  end if;
  new_streak := s.streak_count; new_freezes := s.streak_freezes;
  if s.last_active_on is null then new_streak := 1;
  elsif today > s.last_active_on then
    if today - s.last_active_on = 1 then new_streak := s.streak_count + 1;
    elsif today - s.last_active_on = 2 and new_freezes > 0 then new_streak := s.streak_count + 1; new_freezes := new_freezes - 1;
    else new_streak := 1; end if;
  end if;
  new_best := greatest(s.streak_best, new_streak);
  update public.user_stats set kiwis = s.kiwis + reward, xp = s.xp + earned_xp,
    hearts = new_hearts, hearts_refill_at = next_refill, streak_count = new_streak,
    streak_best = new_best, streak_freezes = new_freezes, last_active_on = greatest(coalesce(s.last_active_on, today), today)
    where user_id = p_user;
  best := case when p_score is null then previous.best_score else greatest(coalesce(previous.best_score, 0), p_score) end;
  insert into public.lesson_progress(user_id, lesson_id, status, best_score, first_score, latest_score, attempts, kiwis_earned, completed_at)
  values (p_user, p_lesson, 'completed', best, case when is_first and previous.user_id is null then p_score else previous.first_score end,
          p_score, coalesce(previous.attempts, 0) + 1, coalesce(previous.kiwis_earned, 0) + reward, coalesce(previous.completed_at, now()))
  on conflict (user_id, lesson_id) do update set status = excluded.status, best_score = excluded.best_score,
    first_score = excluded.first_score, latest_score = excluded.latest_score, attempts = excluded.attempts,
    kiwis_earned = excluded.kiwis_earned, completed_at = excluded.completed_at;
  insert into public.quiz_answers(user_id, lesson_id, question_id, choice_id, is_correct)
  select p_user, p_lesson, value->>'questionId', value->>'choiceId', (value->>'correct')::boolean
  from jsonb_array_elements(p_answers);
  insert into public.lesson_checklist_items(user_id, lesson_id, checklist_id, content_version, item_id, status)
  select p_user, p_lesson, checklist->>'id', (checklist->>'version')::integer, item->>'id', item->>'status'
  from jsonb_array_elements(p_checklists) checklist cross join lateral jsonb_array_elements(checklist->'items') item
  on conflict (user_id, lesson_id, checklist_id, content_version, item_id)
  do update set status = excluded.status, updated_at = now();
  insert into public.events(user_id, name, props) values (p_user, 'lesson_completed', jsonb_build_object('lesson_id', p_lesson, 'operation_id', p_operation));
  if is_first and cardinality(p_path_lessons) > 0 and not exists (
    select 1 from unnest(p_path_lessons) as item(id)
    where not exists (select 1 from public.lesson_progress lp where lp.user_id = p_user and lp.lesson_id = item.id and lp.status = 'completed')
  ) then
    insert into public.events(user_id, name, props) values (p_user, 'path_completed', jsonb_build_object('path_id', p_path));
  end if;
  result := jsonb_build_object('stats', jsonb_build_object('kiwis', s.kiwis + reward, 'hearts', new_hearts, 'xp', s.xp + earned_xp,
      'streak', jsonb_build_object('count', new_streak, 'best', new_best, 'freezes', new_freezes, 'lastActiveDay', today)),
    'progress', jsonb_build_object('lessonId', p_lesson, 'bestScore', best, 'completed', true),
    'awarded', jsonb_build_object('kiwis', reward, 'xp', earned_xp), 'accuracy', p_score);
  insert into public.lesson_completion_operations(user_id, operation_id, response, request) values (p_user, p_operation, result, request_data);
  return result;
end $$;
revoke all on function public.complete_lesson_atomic(uuid, uuid, text, text, text[], numeric, integer, integer, integer, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.complete_lesson_atomic(uuid, uuid, text, text, text[], numeric, integer, integer, integer, jsonb, jsonb, jsonb) to service_role;
