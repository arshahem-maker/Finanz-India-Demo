begin;
select (public.complete_lesson_atomic('55555555-5555-4555-8555-555555555555','60000000-0000-4000-8000-00000000000a','sip-fno-is-not-a-shortcut','sip-path',array['welcome-to-finanz','sip-what-is-investing','sip-habit-not-hype','sip-direct-vs-regular','sip-fno-is-not-a-shortcut','sip-first-checklist'],100,0,0,0,'[]'::jsonb,'[]'::jsonb,'[]'::jsonb))->'awarded' as session_a;
select pg_sleep(2);
commit;
