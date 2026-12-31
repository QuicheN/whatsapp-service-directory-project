-- Checks every table against every kind of caller, using two communities that each fill every table.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

create schema tests;
grant usage on schema tests to anon, authenticated;

create function tests.add_community(p text) returns void language plpgsql as $$
declare
  c uuid := (p || '0000000-0000-0000-0000-00000000000c')::uuid;
  member uuid := (p || '0000000-0000-0000-0000-000000000001')::uuid;
  reviewer uuid := (p || '0000000-0000-0000-0000-000000000002')::uuid;
  contractor uuid := (p || '0000000-0000-0000-0000-0000000000c1')::uuid;
  person uuid := (p || '0000000-0000-0000-0000-0000000000e1')::uuid;
  upload uuid := (p || '0000000-0000-0000-0000-0000000000f1')::uuid;
  mention uuid := (p || '0000000-0000-0000-0000-0000000000d1')::uuid;
  hash text := repeat(p, 64);
begin
  insert into auth.users (id) values (member), (reviewer);
  insert into communities (id, name, invite_code_hash, reviewer_code_hash, timezone)
    values (c, 'Test ' || p, '$2a$04$' || repeat('a', 53), '$2a$04$' || repeat('a', 53), 'America/Chicago');
  insert into members (user_id, community_id, role)
    values (member, c, 'member'), (reviewer, c, 'reviewer');
  insert into contractors (id, community_id, name, trade, status, verified)
    values (contractor, c, 'Contractor ' || p, 'plumbing', 'active', true);
  insert into contractor_other_trades values (contractor, 'hvac');
  insert into contractor_aliases values (contractor, 'Alias ' || p);
  insert into contractor_phones values (contractor, c, '+13125550142');
  insert into people values (person, c);
  insert into person_keys values (c, hash, person);
  insert into uploads (id, community_id, user_id, consent_admin, consent_group, consent_ai, consent_ai_provider)
    values (upload, c, member, true, true, true, 'meta');
  insert into seen_messages values (c, hash, person, upload, now());
  insert into mentions (id, community_id, contractor_id, person_id, upload_id, source, type, rating, firsthand, summary, occurred_at, status)
    values (mention, c, contractor, person, upload, 'group_chat', 'experience', 'mixed', true, 'Summary ' || p, now(), 'counted');
  insert into mention_sources values (mention, c, hash);
  insert into review_queue (community_id, kind, mention_id) values (c, 'reported', mention);
  insert into reports (community_id, mention_id, user_id, reasons)
    values (c, mention, member, '{factually_wrong}');
  insert into contractor_replies (mention_id, body) values (mention, 'Reply ' || p);
  insert into hidden_neighbors (community_id, user_id, hidden_person_id) values (c, member, person);
end $$;
select tests.add_community('a');
select tests.add_community('b');
insert into auth.users (id) values ('c0000000-0000-0000-0000-000000000001');

-- Signs in as a user, or as nobody (null), and reports how many rows each table shows.
create function tests.visible_rows(who uuid) returns table (relation text, seen text)
language plpgsql as $$
begin
  perform set_config('request.jwt.claims', coalesce(json_build_object('sub', who)::text, ''), true);
  perform set_config('role', case when who is null then 'anon' else 'authenticated' end, true);
  for relation in
    select c.relname from pg_catalog.pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v', 'm', 'p', 'f')
    order by c.relname collate "C"
  loop
    begin
      execute format('select count(*)::text from public.%I', relation) into seen;
    exception when insufficient_privilege then
      seen := 'denied';
    end;
    return next;
  end loop;
  perform set_config('role', 'postgres', true);
end $$;

-- A new table fails these tests until someone decides who can read it.
create temp table expected (relation text, member text, reviewer text, no_community text);
insert into expected values
  ('communities', '1', '1', '0'),
  ('contractor_aliases', '1', '1', '0'),
  ('contractor_other_trades', '1', '1', '0'),
  ('contractor_phones', '1', '1', '0'),
  ('contractor_replies', 'denied', 'denied', 'denied'),
  ('contractors', '1', '1', '0'),
  ('evidence', '1', '1', '0'),
  ('hidden_neighbors', 'denied', 'denied', 'denied'),
  ('members', '1', '1', '0'),
  ('mention_sources', 'denied', 'denied', 'denied'),
  ('mentions', '0', '1', '0'),
  ('people', 'denied', 'denied', 'denied'),
  ('person_keys', 'denied', 'denied', 'denied'),
  ('reports', '0', '1', '0'),
  ('review_queue', '0', '1', '0'),
  ('seen_messages', 'denied', 'denied', 'denied'),
  ('uploads', '1', '0', '0');

select results_eq(
  $$select * from tests.visible_rows('a0000000-0000-0000-0000-000000000001')$$,
  $$select relation, member from expected order by relation collate "C"$$,
  'a member sees one community and no queue, reports or pseudonyms');
select results_eq(
  $$select * from tests.visible_rows('a0000000-0000-0000-0000-000000000002')$$,
  $$select relation, reviewer from expected order by relation collate "C"$$,
  'a reviewer also sees their queue, mentions and reports, but no pseudonyms');
select results_eq(
  $$select * from tests.visible_rows('b0000000-0000-0000-0000-000000000001')$$,
  $$select relation, member from expected order by relation collate "C"$$,
  'a member of another community sees the same amount, from their own');
select results_eq(
  $$select * from tests.visible_rows('c0000000-0000-0000-0000-000000000001')$$,
  $$select relation, no_community from expected order by relation collate "C"$$,
  'a signed-in user without a community sees nothing');
select results_eq(
  $$select * from tests.visible_rows(null)$$,
  $$select relation, 'denied' from expected order by relation collate "C"$$,
  'someone who is not signed in is refused everywhere');

-- The app cannot write anywhere, whatever the role.
select is_empty(
  $$select r.role, c.relname, p.privilege
    from pg_class c, unnest(array['anon', 'authenticated']) r(role),
      unnest(array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']) p(privilege)
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v', 'm', 'p', 'f')
      and has_table_privilege(r.role, c.oid, p.privilege)$$,
  'the app has no write access to any table');
select is_empty(
  $$select c.relname, a.attname
    from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0,
      unnest(array['anon', 'authenticated']) r(role)
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v', 'm', 'p', 'f')
      and not a.attisdropped
      and has_column_privilege(r.role, c.oid, a.attnum, 'INSERT, UPDATE')$$,
  'the app has no write access to any column');
select is_empty(
  $$select relname from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity$$,
  'every table has row level security on');

create table public.added_later (id int);
select ok(
  not has_table_privilege('authenticated', 'public.added_later', 'SELECT')
  and not has_table_privilege('anon', 'public.added_later', 'SELECT'),
  'a table added later starts closed to the app');

-- As a member of A: the rows are A's, and naming B's rows directly finds nothing.
set local role authenticated;
set local request.jwt.claims = '{"sub": "a0000000-0000-0000-0000-000000000001"}';
select results_eq('select name from contractors', $$values ('Contractor a')$$, 'members see their own contractors');
select results_eq('select alias from contractor_aliases', $$values ('Alias a')$$, 'members see their own aliases');
select results_eq('select summary, contractor_reply from evidence', $$values ('Summary a', 'Reply a')$$, 'members see their own evidence');
select results_eq('select name from communities', $$values ('Test a')$$, 'members see their own community');
select results_eq('select user_id from members', $$values ('a0000000-0000-0000-0000-000000000001'::uuid)$$, 'members see only their own membership');
select results_eq('select id from uploads', $$values ('a0000000-0000-0000-0000-0000000000f1'::uuid)$$, 'members see their own uploads');
select is_empty(
  $$select 1 from evidence where contractor_id = 'b0000000-0000-0000-0000-0000000000c1'$$,
  'asking for another community''s evidence finds nothing');
select throws_ok('select invite_code_hash from communities', '42501', null, 'members cannot read the invite code hash');
select throws_ok('select reviewer_code_hash from communities', '42501', null, 'members cannot read the reviewer code hash');
select throws_ok(
  $$update members set role = 'reviewer'$$, '42501', null, 'members cannot promote themselves');

-- As a reviewer of A.
set local request.jwt.claims = '{"sub": "a0000000-0000-0000-0000-000000000002"}';
select results_eq('select mention_id from review_queue', $$values ('a0000000-0000-0000-0000-0000000000d1'::uuid)$$, 'reviewers see their own queue');
select results_eq('select mention_id from reports', $$values ('a0000000-0000-0000-0000-0000000000d1'::uuid)$$, 'reviewers see their own reports');
select results_eq('select summary from mentions', $$values ('Summary a')$$, 'reviewers see their own mentions');
select throws_ok('select person_id from mentions', '42501', null, 'reviewers cannot see which chat sender wrote a mention');
select throws_ok('select user_id from mentions', '42501', null, 'reviewers cannot see which account wrote a review');
select throws_ok('select user_id from reports', '42501', null, 'reviewers cannot see who sent a report');

select * from finish();
rollback;
