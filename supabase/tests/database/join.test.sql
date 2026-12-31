begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users (id) select ('d0000000-0000-0000-0000-00000000000' || n)::uuid from generate_series(1, 4) n;
insert into communities (id, name, invite_code_hash, reviewer_code_hash, timezone) values
  ('d0000000-0000-0000-0000-0000000000c1', 'Join A',
   extensions.crypt('TEST-A-INVITE', extensions.gen_salt('bf')),
   extensions.crypt('TEST-A-REVIEWER', extensions.gen_salt('bf')), 'America/Chicago'),
  ('d0000000-0000-0000-0000-0000000000c2', 'Join B',
   extensions.crypt('TEST-B-INVITE', extensions.gen_salt('bf')), null, 'America/Chicago');

create function pg_temp.try_join(n int, code text) returns text language sql as $$
  select concat_ws(' ', result, community_name, role)
  from join_community(('d0000000-0000-0000-0000-00000000000' || n)::uuid, code)
$$;

select is(pg_temp.try_join(1, 'TEST-A-INVITE'), 'joined Join A member', 'an invite code joins as a member');
select is(pg_temp.try_join(1, 'TEST-A-INVITE'), 'joined Join A member', 'joining again is harmless');
select is(pg_temp.try_join(1, 'TEST-B-INVITE'), 'other_community', 'a second community is refused');
select is(pg_temp.try_join(1, 'TEST-A-REVIEWER'), 'joined Join A reviewer', 'the reviewer code promotes a member');
select is(pg_temp.try_join(1, 'TEST-A-INVITE'), 'joined Join A reviewer', 'the invite code does not demote a reviewer');
select is(pg_temp.try_join(2, 'TEST-A-REVIEWER'), 'joined Join A reviewer', 'the reviewer code joins as a reviewer');
select is(pg_temp.try_join(9, 'TEST-A-INVITE'), 'unknown_user', 'a deleted account is reported');

-- Five wrong codes lock the account, even for a right code, for 15 minutes.
select is(pg_temp.try_join(3, 'WRONG'), 'invalid_code', 'wrong code ' || n) from generate_series(1, 5) n;
select is(pg_temp.try_join(3, 'TEST-A-INVITE'), 'too_many_attempts', 'the sixth attempt is refused');
select is(pg_temp.try_join(4, 'TEST-A-INVITE'), 'joined Join A member', 'other accounts are not affected');
select is_empty(
  $$select 1 from members where user_id = 'd0000000-0000-0000-0000-000000000003'$$,
  'a locked account did not join');
update private.failed_joins set failed_at = now() - interval '16 minutes';
select is(pg_temp.try_join(3, 'TEST-A-INVITE'), 'joined Join A member', 'the lock ends after 15 minutes');

select is_empty(
  $$select p.oid::regprocedure from pg_proc p, unnest(array['anon', 'authenticated']) r(role)
    where p.pronamespace = 'public'::regnamespace and has_function_privilege(r.role, p.oid, 'EXECUTE')$$,
  'the app cannot call any database function directly');
select ok(
  not has_table_privilege('authenticated', 'private.failed_joins', 'SELECT')
  and not has_table_privilege('anon', 'private.failed_joins', 'SELECT'),
  'failed attempts are private');

select * from finish();
rollback;
