-- A single conditional upsert prevents concurrent requests from exceeding the daily allowance.
create or replace function public.consume_ai_allowance(p_user uuid, p_day date, p_limit integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare consumed integer;
begin
  if p_limit < 1 or p_limit > 20 then return false; end if;
  insert into public.ai_usage(user_id, day, count) values (p_user, p_day, 1)
  on conflict (user_id, day) do update set count = public.ai_usage.count + 1
    where public.ai_usage.count < p_limit
  returning count into consumed;
  return consumed is not null;
end $$;
revoke all on function public.consume_ai_allowance(uuid, date, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_allowance(uuid, date, integer) to service_role;
