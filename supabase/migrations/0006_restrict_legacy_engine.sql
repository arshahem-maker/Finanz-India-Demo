-- Legacy functions expose individual referrals or small daily cells.
-- Service access remains available for migration and reconciliation.
revoke execute on function public.engine_overview(integer) from public, anon, authenticated;
revoke execute on function public.engine_daily(integer) from public, anon, authenticated;
