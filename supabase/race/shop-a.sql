begin;
select public.buy_shop_item_atomic('88888888-8888-4888-8888-888888888888','frame-gold',40) as a;
select pg_sleep(2);
commit;
