-- Maple Hollow: invented sample data for local use. `supabase db reset` loads it.
-- Dates are relative to today, so the scores match the design screens right after a reset.

-- The invite code is MAPLE-42. There is no reviewer code here because this repository is public.
insert into public.communities (id, name, invite_code_hash, timezone) values
  ('10000000-0000-4000-8000-000000000001', 'Maple Hollow',
   extensions.crypt('MAPLE-42', extensions.gen_salt('bf')), 'America/Chicago');

insert into public.contractors (id, community_id, name, trade, status) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Luis Plumbing', 'plumbing', 'active'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Marta & Sons Plumbing', 'plumbing', 'active'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'DrainKing Pete', 'plumbing', 'active'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', 'Dave Kowalski Electric', 'electrical', 'active'),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000001', 'Dave''s Handy Services', 'handyman', 'active');

insert into public.contractor_other_trades (contractor_id, trade) values
  ('20000000-0000-4000-8000-000000000001', 'hvac'),
  ('20000000-0000-4000-8000-000000000005', 'electrical');

-- Both Daves share an alias on purpose: "Call Dave" must go to a reviewer.
insert into public.contractor_aliases (contractor_id, alias) values
  ('20000000-0000-4000-8000-000000000001', 'Luis'),
  ('20000000-0000-4000-8000-000000000002', 'Marta'),
  ('20000000-0000-4000-8000-000000000003', 'Pete'),
  ('20000000-0000-4000-8000-000000000003', 'DrainKing'),
  ('20000000-0000-4000-8000-000000000004', 'Dave'),
  ('20000000-0000-4000-8000-000000000004', 'Dave Kowalski'),
  ('20000000-0000-4000-8000-000000000005', 'Dave'),
  ('20000000-0000-4000-8000-000000000005', 'Handy Dave');

insert into public.contractor_phones (contractor_id, community_id, phone_e164) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '+13125550142'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', '+13125550117'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', '+13125550163'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', '+13125550128'),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000001', '+13125550185');

-- Twenty chat senders, one finished upload, and one app account that can't sign in.
insert into public.people (id, community_id)
select ('30000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid,
  '10000000-0000-4000-8000-000000000001'
from generate_series(1, 20) n;

insert into public.uploads (id, community_id, status, consent_admin, consent_group, consent_ai, consent_ai_provider, finished_at) values
  ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'done', true, true, true, 'sample data', now());

-- The auth server fails to list accounts whose token columns are null.
insert into auth.users (id, instance_id, aud, role, is_anonymous, raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change, email_change_token_new, created_at, updated_at) values
  ('50000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   true, '{}', '{}', '', '', '', '', now(), now());
insert into public.members (user_id, community_id) values
  ('50000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001');

-- Neighbor 0 is the app account; 1 to 20 are chat senders.
insert into public.mentions (community_id, contractor_id, person_id, user_id, upload_id, source, type,
  rating, firsthand, service, summary, praise_tags, concern_tags, occurred_at, status)
select
  '10000000-0000-4000-8000-000000000001',
  ('20000000-0000-4000-8000-' || lpad(contractor::text, 12, '0'))::uuid,
  case when neighbor > 0 then ('30000000-0000-4000-8000-' || lpad(neighbor::text, 12, '0'))::uuid end,
  case when neighbor = 0 then '50000000-0000-4000-8000-000000000001'::uuid end,
  case when neighbor > 0 then '40000000-0000-4000-8000-000000000001'::uuid end,
  case when neighbor > 0 then 'group_chat' else 'in_app' end::public.mention_source,
  case when rating like '%negative' then 'complaint' else 'experience' end::public.mention_type,
  rating::public.rating, true, service, summary, praise::text[], concerns::text[],
  now() - make_interval(days => days_ago), 'counted'
from (values
  -- Luis Plumbing: 18 of 20 thumbs up, score 82
  (1, 1, 6, 'strong_positive', 'Leak repair', 'Came the same day and fixed the problem.', '{same-day visits}', '{}'),
  (1, 0, 24, 'strong_positive', 'Water heater', 'Clear price before starting. Would hire again.', '{fair pricing}', '{}'),
  (1, 2, 38, 'strong_positive', 'Drain cleaning', 'Cleared a kitchen drain another company gave up on.', '{AC and drain work}', '{}'),
  (1, 3, 57, 'strong_positive', 'AC drain line', 'Found the clogged AC line in minutes.', '{AC and drain work}', '{}'),
  (1, 4, 66, 'mixed', 'Leak repair', 'Good work, but arrived late.', '{}', '{arrived later than promised}'),
  (1, 5, 83, 'strong_positive', 'Toilet repair', 'Answered the phone and came that afternoon.', '{same-day visits}', '{}'),
  (1, 6, 97, 'strong_positive', 'Faucet replacement', 'Charged exactly what was quoted.', '{fair pricing}', '{}'),
  (1, 7, 118, 'mixed', 'Water heater', 'Solid repair after a two-hour wait.', '{}', '{arrived later than promised}'),
  (1, 8, 131, 'strong_positive', 'Drain cleaning', 'Explained the cause and left the area clean.', '{AC and drain work}', '{}'),
  (1, 9, 149, 'mild_positive', 'Leak repair', 'Fixed the leak without any fuss.', '{}', '{}'),
  (1, 10, 176, 'strong_positive', 'Burst pipe', 'Came within an hour for a burst pipe.', '{same-day visits}', '{}'),
  (1, 11, 204, 'strong_positive', 'AC drain line', 'AC stopped leaking and has been fine since.', '{AC and drain work}', '{}'),
  (1, 12, 231, 'strong_positive', 'Garbage disposal', 'Fair price and quick work.', '{fair pricing}', '{}'),
  (1, 13, 262, 'strong_positive', 'Shower valve', 'Replaced the valve without damaging the tile.', '{}', '{}'),
  (1, 14, 290, 'strong_positive', 'Sump pump', 'Had the right pump on the truck.', '{same-day visits}', '{}'),
  (1, 15, 318, 'strong_positive', 'Drain cleaning', 'Main drain has been clear ever since.', '{AC and drain work}', '{}'),
  (1, 16, 347, 'strong_positive', 'Leak repair', 'Talked us out of a repair we did not need.', '{fair pricing}', '{}'),
  (1, 17, 385, 'strong_positive', 'Water heater', 'New heater installed the day the old one failed.', '{same-day visits}', '{}'),
  (1, 18, 410, 'strong_positive', 'Hose spigot', 'Quick, tidy and reasonably priced.', '{fair pricing}', '{}'),
  (1, 19, 430, 'strong_positive', 'Pipe replacement', 'Careful work in an old house.', '{}', '{}'),
  -- Marta & Sons Plumbing: 9 of 10, score 77
  (2, 2, 15, 'strong_positive', 'Bathroom remodel', 'Finished the bathroom plumbing on schedule.', '{on time}', '{}'),
  (2, 0, 36, 'strong_positive', 'Leak repair', 'Polite, on time and thorough.', '{on time}', '{}'),
  (2, 5, 52, 'mixed', 'Water heater', 'Works well, but cost more than the estimate.', '{}', '{final price above estimate}'),
  (2, 8, 71, 'strong_positive', 'Toilet repair', 'Explained every option before starting.', '{clear explanations}', '{}'),
  (2, 11, 104, 'strong_positive', 'Dishwasher line', 'Arrived on time and cleaned up afterward.', '{on time}', '{}'),
  (2, 13, 139, 'strong_positive', 'Pipe replacement', 'Honest about what could wait.', '{clear explanations}', '{}'),
  (2, 16, 172, 'strong_positive', 'Leak repair', 'Tracked down a leak two others missed.', '{}', '{}'),
  (2, 18, 215, 'strong_positive', 'Sink installation', 'Neat installation and no surprises.', '{}', '{}'),
  (2, 19, 248, 'strong_positive', 'Drain cleaning', 'Showed us how to avoid the next clog.', '{clear explanations}', '{}'),
  (2, 20, 301, 'strong_positive', 'Water softener', 'Still working perfectly.', '{}', '{}'),
  -- DrainKing Pete: 4 of 6, score 59
  (3, 3, 19, 'strong_negative', 'Drain cleaning', 'Drain backed up again two days later.', '{}', '{problem came back}'),
  (3, 6, 45, 'strong_positive', 'Drain cleaning', 'Cheap and fast for a simple clog.', '{low prices}', '{}'),
  (3, 9, 78, 'strong_positive', 'Sewer line', 'Cleared roots from the sewer line.', '{}', '{}'),
  (3, 12, 110, 'mild_negative', 'Leak repair', 'Needed a second visit to finish.', '{}', '{problem came back}'),
  (3, 14, 152, 'strong_positive', 'Drain cleaning', 'Came on a Sunday at no extra charge.', '{low prices}', '{}'),
  (3, 17, 238, 'strong_positive', 'Drain cleaning', 'Did the job for less than quoted.', '{low prices}', '{}'),
  -- Dave Kowalski Electric. Dave's Handy Services has no ratings yet, on purpose.
  (4, 4, 33, 'strong_positive', 'Porch wiring', 'Rewired the porch and tested everything.', '{careful work}', '{}'),
  (4, 10, 94, 'strong_positive', 'Panel upgrade', 'Handled the permit and the inspection.', '{careful work}', '{}'),
  (4, 15, 187, 'mild_positive', 'Ceiling fan', 'Good job on the fan and switch.', '{}', '{}')
) as votes (contractor, neighbor, days_ago, rating, service, summary, praise, concerns);
