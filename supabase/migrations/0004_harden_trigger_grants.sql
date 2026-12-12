-- Smallest fix after the Supabase advisors (anon_security_definer_function_executable):
-- handle_new_user() is a signup trigger and must never be callable as an RPC. Triggers still fire
-- without EXECUTE granted to the calling role.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
