select pg_sleep(0.5);
begin;
select public.buy_shop_item_atomic('88888888-8888-4888-8888-888888888888','theme-teal',60) as b;
commit;
