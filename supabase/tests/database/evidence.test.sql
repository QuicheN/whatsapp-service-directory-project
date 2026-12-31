begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users (id) values
  ('a0000000-0000-0000-0000-000000000001'), ('a0000000-0000-0000-0000-000000000002');
insert into communities (id, name, invite_code_hash, timezone) values
  ('a0000000-0000-0000-0000-00000000000c', 'Test A', '$2a$04$' || repeat('a', 53), 'America/Chicago');
insert into members (user_id, community_id) values
  ('a0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-00000000000c'),
  ('a0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-00000000000c');
insert into contractors (id, community_id, name, trade, status, verified) values
  ('a0000000-0000-0000-0000-0000000000c1', 'a0000000-0000-0000-0000-00000000000c', 'Checked', 'plumbing', 'active', true),
  ('a0000000-0000-0000-0000-0000000000c2', 'a0000000-0000-0000-0000-00000000000c', 'Unchecked', 'plumbing', 'active', false);
-- 03:00 UTC on 1 November is still October in Chicago.
insert into mentions (id, community_id, contractor_id, user_id, source, type, rating, firsthand, summary, occurred_at, status) values
  ('a0000000-0000-0000-0000-0000000000d1', 'a0000000-0000-0000-0000-00000000000c', 'a0000000-0000-0000-0000-0000000000c1',
   'a0000000-0000-0000-0000-000000000001', 'in_app', 'experience', 'mixed', true, 'Late.', '2026-11-01 03:00+00', 'counted'),
  ('a0000000-0000-0000-0000-0000000000d2', 'a0000000-0000-0000-0000-00000000000c', 'a0000000-0000-0000-0000-0000000000c2',
   'a0000000-0000-0000-0000-000000000001', 'in_app', 'experience', 'mixed', true, 'Slow.', '2026-11-20 12:00+00', 'counted'),
  ('a0000000-0000-0000-0000-0000000000d3', 'a0000000-0000-0000-0000-00000000000c', 'a0000000-0000-0000-0000-0000000000c1',
   'a0000000-0000-0000-0000-000000000002', 'in_app', 'experience', 'mixed', true, 'Unsure.', '2026-11-20 12:00+00', 'pending'),
  ('a0000000-0000-0000-0000-0000000000d4', 'a0000000-0000-0000-0000-00000000000c', 'a0000000-0000-0000-0000-0000000000c2',
   'a0000000-0000-0000-0000-000000000002', 'in_app', 'experience', 'mixed', true, null, '2026-11-20 12:00+00', 'removed');
insert into contractor_replies (mention_id, body) values
  ('a0000000-0000-0000-0000-0000000000d1', 'Sorry about that.'),
  ('a0000000-0000-0000-0000-0000000000d2', 'Sorry about that.');

select columns_are('public', 'evidence', array[
  'id', 'contractor_id', 'source', 'rating', 'service', 'summary', 'praise_tags', 'concern_tags',
  'month', 'contractor_reply'
], 'evidence exposes no person, user, upload or exact time');

set local role authenticated;
set local request.jwt.claims = '{"sub": "a0000000-0000-0000-0000-000000000001"}';

select results_eq(
  $$select summary from evidence order by summary$$, $$values ('Late.'), ('Slow.')$$,
  'only counted mentions are evidence');
select results_eq(
  $$select month from evidence where summary = 'Late.'$$, $$values (date '2026-10-01')$$,
  'the month uses the community''s time zone');
select results_eq(
  $$select summary, contractor_reply from evidence order by summary$$,
  $$values ('Late.', 'Sorry about that.'), ('Slow.', null)$$,
  'a reply shows only for a verified contractor');

select * from finish();
rollback;
