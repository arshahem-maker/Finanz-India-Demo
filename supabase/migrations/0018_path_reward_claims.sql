-- Path reward claims (Radar P01). Replaces the path bonus rule from 0017.
--
-- Defect fixed: 0017 paid the 50-kiwi bonus to any first completion while every lesson in the path list the caller
-- sent was complete. The finishing lesson did not have to be on the path, so an optional lesson completed after the
-- path paid a second bonus. The list came from the caller, so a complete-looking list was enough.
--
-- Policy after this migration:
--   1. The bonus is paid only by a first completion of a lesson that is itself in the path list.
--   2. Every lesson in the list must already be completed.
--   3. Each (learner, path) is claimed once. The claim is inserted with ON CONFLICT DO NOTHING in the same
--      transaction, so a second or concurrent completion finds the claim taken and pays nothing.
--   4. Claims made before this migration are copied from the event log, keeping the first event for each path.
--      Nothing is deleted or debited. A learner who was paid twice keeps the kiwis, and the table records one claim.

create table if not exists public.path_reward_claims (
  user_id uuid not null references auth.users(id) on delete cascade,
  path_id text not null check (char_length(path_id) <= 64),
  lesson_id text check (lesson_id is null or char_length(lesson_id) <= 64),
  kiwis integer not null check (kiwis >= 0),
  source text not null default 'completion' check (source in ('completion', 'history')),
  claimed_at timestamptz not null default now(),
  primary key (user_id, path_id)
);

alter table public.path_reward_claims enable row level security;
create policy path_claims_select_own on public.path_reward_claims for select to authenticated
  using ((select auth.uid()) = user_id);

-- Conservative backfill: one claim per learner and path, taken from the earliest recorded path_completed event.
insert into public.path_reward_claims (user_id, path_id, lesson_id, kiwis, source, claimed_at)
select distinct on (e.user_id, e.props->>'path_id')
  e.user_id, e.props->>'path_id', null, greatest(coalesce((e.props->>'kiwis')::integer, 0), 0), 'history', e.created_at
from public.events e
where e.name = 'path_completed' and e.user_id is not null and e.props ? 'path_id'
order by e.user_id, e.props->>'path_id', e.created_at, e.id
on conflict (user_id, path_id) do nothing;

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
  path_bonus integer := 0;
  claimed integer := 0;
  final_kiwis integer;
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
  -- Path bonus: the finishing lesson must be on the path, every listed lesson must be complete, and the claim must be new.
  if is_first and p_lesson = any (p_path_lessons) and not exists (
    select 1 from unnest(p_path_lessons) as item(id)
    where not exists (select 1 from public.lesson_progress lp where lp.user_id = p_user and lp.lesson_id = item.id and lp.status = 'completed')
  ) then
    insert into public.path_reward_claims (user_id, path_id, lesson_id, kiwis, source)
    values (p_user, p_path, p_lesson, 50, 'completion')
    on conflict (user_id, path_id) do nothing;
    get diagnostics claimed = row_count;
    if claimed = 1 then
      path_bonus := 50;
      update public.user_stats set kiwis = kiwis + path_bonus where user_id = p_user;
      insert into public.events(user_id, name, props) values (p_user, 'path_completed', jsonb_build_object('path_id', p_path, 'kiwis', path_bonus));
    end if;
  end if;
  final_kiwis := s.kiwis + reward + path_bonus;
  result := jsonb_build_object('stats', jsonb_build_object('kiwis', final_kiwis, 'hearts', new_hearts, 'xp', s.xp + earned_xp,
      'streak', jsonb_build_object('count', new_streak, 'best', new_best, 'freezes', new_freezes, 'lastActiveDay', today)),
    'progress', jsonb_build_object('lessonId', p_lesson, 'bestScore', best, 'completed', true),
    'awarded', jsonb_build_object('kiwis', reward + path_bonus, 'xp', earned_xp, 'pathBonus', path_bonus), 'accuracy', p_score);
  insert into public.lesson_completion_operations(user_id, operation_id, response, request) values (p_user, p_operation, result, request_data);
  return result;
end $$;
revoke all on function public.complete_lesson_atomic(uuid, uuid, text, text, text[], numeric, integer, integer, integer, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.complete_lesson_atomic(uuid, uuid, text, text, text[], numeric, integer, integer, integer, jsonb, jsonb, jsonb) to service_role;
