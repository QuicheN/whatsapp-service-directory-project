begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

-- Two communities, each with one account, contractor, chat sender and upload.
insert into auth.users (id) values
  ('a0000000-0000-0000-0000-000000000001'), ('b0000000-0000-0000-0000-000000000001');
insert into communities (id, name, invite_code_hash, timezone) values
  ('a0000000-0000-0000-0000-00000000000c', 'Test A', '$2a$04$' || repeat('a', 53), 'America/Chicago'),
  ('b0000000-0000-0000-0000-00000000000c', 'Test B', '$2a$04$' || repeat('a', 53), 'America/Chicago');
insert into members (user_id, community_id) values
  ('a0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-00000000000c'),
  ('b0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-00000000000c');
insert into contractors (id, community_id, name, trade, status) values
  ('a0000000-0000-0000-0000-0000000000c1', 'a0000000-0000-0000-0000-00000000000c', 'A Plumbing', 'plumbing', 'active'),
  ('b0000000-0000-0000-0000-0000000000c1', 'b0000000-0000-0000-0000-00000000000c', 'B Plumbing', 'plumbing', 'active');
insert into people (id, community_id) values
  ('a0000000-0000-0000-0000-0000000000e1', 'a0000000-0000-0000-0000-00000000000c');
insert into uploads (id, community_id, user_id, consent_admin, consent_group, consent_ai, consent_ai_provider) values
  ('a0000000-0000-0000-0000-0000000000f1', 'a0000000-0000-0000-0000-00000000000c',
   'a0000000-0000-0000-0000-000000000001', true, true, true, 'meta');
insert into seen_messages (community_id, message_hash, person_id, upload_id, sent_at) values
  ('a0000000-0000-0000-0000-00000000000c', repeat('a', 64),
   'a0000000-0000-0000-0000-0000000000e1', 'a0000000-0000-0000-0000-0000000000f1', now());
insert into mentions (id, community_id, contractor_id, person_id, upload_id, source, type, rating, firsthand, summary, occurred_at) values
  ('a0000000-0000-0000-0000-0000000000d1', 'a0000000-0000-0000-0000-00000000000c',
   'a0000000-0000-0000-0000-0000000000c1', 'a0000000-0000-0000-0000-0000000000e1',
   'a0000000-0000-0000-0000-0000000000f1', 'group_chat', 'experience', 'mixed', true, 'Late.', now());
insert into mention_sources values
  ('a0000000-0000-0000-0000-0000000000d1', 'a0000000-0000-0000-0000-00000000000c', repeat('a', 64));
insert into mentions (id, community_id, contractor_id, user_id, source, type, rating, firsthand, occurred_at, status) values
  ('a0000000-0000-0000-0000-0000000000d2', 'a0000000-0000-0000-0000-00000000000c',
   'a0000000-0000-0000-0000-0000000000c1', 'a0000000-0000-0000-0000-000000000001',
   'in_app', 'experience', 'strong_positive', true, now(), 'counted');
insert into reports (community_id, mention_id, user_id, reasons) values
  ('a0000000-0000-0000-0000-00000000000c', 'a0000000-0000-0000-0000-0000000000d1',
   'a0000000-0000-0000-0000-000000000001', '{factually_wrong}');

-- Communities and membership
select throws_ok(
  $$insert into communities (name, invite_code_hash, timezone) values ('X', '$2a$04$' || repeat('a', 53), 'Mars/Base')$$,
  '22023', null, 'a community needs a real time zone');
select throws_ok(
  $$insert into communities (name, invite_code_hash, timezone) values ('X', 'MAPLE-42', 'UTC')$$,
  '23514', null, 'an invite code cannot be stored unhashed');
select throws_ok(
  $$insert into members (user_id, community_id) values
    ('a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-00000000000c')$$,
  '23505', null, 'an account joins only one community');

-- Contractors
select throws_ok(
  $$insert into contractors (community_id, name, trade, verified) values
    ('a0000000-0000-0000-0000-00000000000c', 'New', 'hvac', true)$$,
  '23514', null, 'an unapproved listing cannot be verified');
select throws_ok(
  $$insert into contractor_phones values
    ('a0000000-0000-0000-0000-0000000000c1', 'a0000000-0000-0000-0000-00000000000c', '312-555-0142')$$,
  '23514', null, 'phones are stored in E.164 format');
select throws_ok(
  $$insert into contractor_phones values
    ('a0000000-0000-0000-0000-0000000000c1', 'b0000000-0000-0000-0000-00000000000c', '+13125550142')$$,
  '23503', null, 'a phone cannot link two communities');
insert into contractor_aliases values ('a0000000-0000-0000-0000-0000000000c1', 'Al');
select throws_ok(
  $$insert into contractor_aliases values ('a0000000-0000-0000-0000-0000000000c1', 'AL')$$,
  '23505', null, 'aliases are unique regardless of case');

-- Uploads
select throws_ok(
  $$insert into uploads (community_id, consent_admin, consent_group, consent_ai, consent_ai_provider)
    values ('a0000000-0000-0000-0000-00000000000c', true, true, false, 'meta')$$,
  '23514', null, 'an upload needs every consent');
select throws_ok(
  $$insert into uploads (community_id, user_id, consent_admin, consent_group, consent_ai, consent_ai_provider)
    values ('a0000000-0000-0000-0000-00000000000c', 'b0000000-0000-0000-0000-000000000001', true, true, true, 'meta')$$,
  '23503', null, 'only a member can upload to a community');

-- Mentions
select throws_ok(
  $$update mentions set contractor_id = 'b0000000-0000-0000-0000-0000000000c1'
    where id = 'a0000000-0000-0000-0000-0000000000d1'$$,
  '23503', null, 'a mention cannot point to another community''s contractor');
select throws_ok(
  $$update mentions set contractor_id = null, status = 'counted'
    where id = 'a0000000-0000-0000-0000-0000000000d1'$$,
  '23514', null, 'a counted mention needs a contractor');
select throws_ok(
  $$update mentions set user_id = 'a0000000-0000-0000-0000-000000000001'
    where id = 'a0000000-0000-0000-0000-0000000000d1'$$,
  '23514', null, 'a chat mention cannot be tied to an app account');
select throws_ok(
  $$update mentions set firsthand = false where id = 'a0000000-0000-0000-0000-0000000000d2'$$,
  '23514', null, 'an in-app review is always firsthand');
select throws_ok(
  $$insert into mentions (community_id, contractor_id, user_id, source, type, rating, firsthand, occurred_at)
    select community_id, contractor_id, user_id, source, type, 'mixed', firsthand, now()
    from mentions where id = 'a0000000-0000-0000-0000-0000000000d2'$$,
  '23505', null, 'an account has one review per contractor');
select throws_ok(
  $$update mentions set status = 'removed' where id = 'a0000000-0000-0000-0000-0000000000d1'$$,
  '23514', null, 'removing a mention must erase its text');
select lives_ok(
  $$update mentions set status = 'removed', summary = null
    where id = 'a0000000-0000-0000-0000-0000000000d1'$$,
  'a mention can be removed once its text is erased');

-- Review queue
select throws_ok(
  $$insert into review_queue (community_id, kind, mention_id, redacted_context) values
    ('a0000000-0000-0000-0000-00000000000c', 'unsure_match', 'a0000000-0000-0000-0000-0000000000d1', 'Call Dave')$$,
  '23514', null, 'a chat snippet needs an expiry date');
select throws_ok(
  $$insert into review_queue (community_id, kind, mention_id, redacted_context, context_expires_at) values
    ('a0000000-0000-0000-0000-00000000000c', 'unsure_match', 'a0000000-0000-0000-0000-0000000000d1', 'Call Dave', now() + interval '31 days')$$,
  '23514', null, 'a chat snippet is kept 30 days at most');
select throws_ok(
  $$insert into review_queue (community_id, kind, mention_id, redacted_context, context_expires_at) values
    ('a0000000-0000-0000-0000-00000000000c', 'new_business', 'a0000000-0000-0000-0000-0000000000d1', 'Call Dave', now() + interval '1 day')$$,
  '23514', null, 'only unsure items keep a chat snippet');
select lives_ok(
  $$insert into review_queue (community_id, kind, mention_id, redacted_context, context_expires_at) values
    ('a0000000-0000-0000-0000-00000000000c', 'unsure_match', 'a0000000-0000-0000-0000-0000000000d1', 'Call Dave', now() + interval '30 days')$$,
  'an unsure item can keep a snippet for 30 days');
select throws_ok(
  $$insert into review_queue (community_id, kind, mention_id) values
    ('a0000000-0000-0000-0000-00000000000c', 'unsure_match', 'a0000000-0000-0000-0000-0000000000d1')$$,
  '23505', null, 'a mention has one open item of each kind');
select throws_ok(
  $$update review_queue set resolved_at = now()
    where mention_id = 'a0000000-0000-0000-0000-0000000000d1'$$,
  '23514', null, 'resolving an item must erase its snippet');

-- Reports and hidden neighbors
select throws_ok(
  $$insert into reports (community_id, mention_id, reasons) values
    ('a0000000-0000-0000-0000-00000000000c', 'a0000000-0000-0000-0000-0000000000d1', '{}')$$,
  '23514', null, 'a report needs a reason');
select throws_ok(
  $$insert into hidden_neighbors (community_id, user_id) values
    ('a0000000-0000-0000-0000-00000000000c', 'a0000000-0000-0000-0000-000000000001')$$,
  '23514', null, 'hiding needs exactly one neighbor');

-- Deleting an account
delete from auth.users where id = 'a0000000-0000-0000-0000-000000000001';
select is_empty(
  $$select 1 from mentions where id = 'a0000000-0000-0000-0000-0000000000d2'$$,
  'deleting an account deletes its in-app reviews');
select isnt_empty(
  $$select 1 from mentions where id = 'a0000000-0000-0000-0000-0000000000d1'$$,
  'deleting an account keeps evidence from chats it uploaded');
select results_eq(
  $$select user_id from uploads where id = 'a0000000-0000-0000-0000-0000000000f1'$$,
  $$values (null::uuid)$$, 'deleting an account unlinks its uploads');
select results_eq(
  $$select user_id from reports where mention_id = 'a0000000-0000-0000-0000-0000000000d1'$$,
  $$values (null::uuid)$$, 'deleting an account keeps its reports without the link');

-- Deleting whole records
delete from seen_messages where upload_id = 'a0000000-0000-0000-0000-0000000000f1';
select is_empty(
  $$select 1 from mention_sources where mention_id = 'a0000000-0000-0000-0000-0000000000d1'$$,
  'forgetting a message removes its links to mentions');
select lives_ok(
  $$delete from communities where id = 'a0000000-0000-0000-0000-00000000000c'$$,
  'a community and everything in it can be deleted');

select * from finish();
rollback;
