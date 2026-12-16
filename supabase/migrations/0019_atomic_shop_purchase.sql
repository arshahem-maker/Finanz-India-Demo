-- Atomic shop purchase (Radar P01). One transaction for the ownership row and the kiwi spend.
--
-- The buy route used to insert the ownership row, then spend kiwis in a separate statement, and delete the row again
-- if the spend failed. If that compensating delete failed, the learner kept a cosmetic item for nothing. This
-- function does both writes in one transaction: they commit together or not at all.
--
-- The balance row is locked with FOR UPDATE, so two purchases on the same balance run one after the other. The second
-- one sees the first one's spend and is refused if it can no longer afford its item.
--
-- The price comes from the server's shop table (the route passes it). A client cannot choose a price.

create or replace function public.buy_shop_item_atomic(p_user uuid, p_item text, p_price integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s public.user_stats%rowtype;
begin
  if p_price is null or p_price <= 0 then raise exception 'invalid price'; end if;
  select * into s from public.user_stats where user_id = p_user for update;
  if not found then raise exception 'missing user stats'; end if;
  if exists (select 1 from public.shop_purchases where user_id = p_user and item_id = p_item) then
    return jsonb_build_object('status', 'already_owned', 'kiwis', s.kiwis);
  end if;
  if s.kiwis < p_price then
    return jsonb_build_object('status', 'insufficient_kiwis', 'kiwis', s.kiwis);
  end if;
  insert into public.shop_purchases (user_id, item_id, kiwis_spent) values (p_user, p_item, p_price);
  update public.user_stats set kiwis = s.kiwis - p_price where user_id = p_user;
  return jsonb_build_object('status', 'bought', 'kiwis', s.kiwis - p_price);
end $$;

revoke all on function public.buy_shop_item_atomic(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.buy_shop_item_atomic(uuid, text, integer) to service_role;
