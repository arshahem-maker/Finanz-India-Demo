select pg_sleep(0.5);
begin;
select (public.complete_lesson_atomic('33333333-3333-4333-8333-333333333333','20000000-0000-4000-8000-00000000000b','sip-first-checklist','sip-path',array['welcome-to-finanz','sip-what-is-investing','sip-habit-not-hype','sip-direct-vs-regular','sip-fno-is-not-a-shortcut','sip-first-checklist'],100,0,0,0,'[]'::jsonb,'[]'::jsonb,'[]'::jsonb))->'awarded' as session_b;
commit;
