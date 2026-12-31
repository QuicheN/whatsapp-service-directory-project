-- Who can read what. The app never writes to these tables: changes go through Edge Functions and
-- the worker, which use privileged roles.

-- Supabase grants every new table to the app's roles. Start from nothing instead, now and for
-- tables added later.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;

alter table public.communities enable row level security;
alter table public.members enable row level security;
alter table public.contractors enable row level security;
alter table public.contractor_other_trades enable row level security;
alter table public.contractor_aliases enable row level security;
alter table public.contractor_phones enable row level security;
alter table public.people enable row level security;
alter table public.person_keys enable row level security;
alter table public.uploads enable row level security;
alter table public.seen_messages enable row level security;
alter table public.mentions enable row level security;
alter table public.mention_sources enable row level security;
alter table public.review_queue enable row level security;
alter table public.reports enable row level security;
alter table public.contractor_replies enable row level security;
alter table public.hidden_neighbors enable row level security;

-- Helpers live outside the schemas the API exposes. They are security definer so policies can look
-- up the caller's membership without depending on the policies of "members".
create schema private;
grant usage on schema private to authenticated;

create function private.my_community_id() returns uuid
language sql stable security definer set search_path = ''
as $$ select community_id from public.members where user_id = (select auth.uid()) $$;

create function private.my_reviewed_community_id() returns uuid
language sql stable security definer set search_path = ''
as $$
  select community_id from public.members
  where user_id = (select auth.uid()) and role = 'reviewer'
$$;

revoke all on function private.my_community_id(), private.my_reviewed_community_id() from public;
grant execute on function private.my_community_id(), private.my_reviewed_community_id()
  to authenticated;

-- Members: their own community, without its code hashes.
grant select (id, name, timezone) on public.communities to authenticated;
create policy "members read their community" on public.communities for select to authenticated
  using (id = (select private.my_community_id()));

grant select on public.members to authenticated;
create policy "people read their own membership" on public.members for select to authenticated
  using (user_id = (select auth.uid()));

-- Unapproved businesses are included; the app labels them "Unverified".
grant select on public.contractors to authenticated;
create policy "members read their contractors" on public.contractors for select to authenticated
  using (community_id = (select private.my_community_id()));

-- These two follow the contractor: the subquery only sees contractors the caller can read.
grant select on public.contractor_other_trades to authenticated;
create policy "members read their contractors' trades" on public.contractor_other_trades
  for select to authenticated
  using (contractor_id in (select id from public.contractors));

grant select on public.contractor_aliases to authenticated;
create policy "members read their contractors' aliases" on public.contractor_aliases
  for select to authenticated
  using (contractor_id in (select id from public.contractors));

grant select on public.contractor_phones to authenticated;
create policy "members read their contractors' phones" on public.contractor_phones
  for select to authenticated
  using (community_id = (select private.my_community_id()));

grant select on public.uploads to authenticated;
create policy "members read their own uploads" on public.uploads for select to authenticated
  using (user_id = (select auth.uid()));

-- Reviewers: the queue and what it refers to, without who wrote or reported it.
grant select (
  id, community_id, contractor_id, source, type, rating, firsthand, service, summary,
  praise_tags, concern_tags, occurred_at, status, created_at
) on public.mentions to authenticated;
create policy "reviewers read mentions" on public.mentions for select to authenticated
  using (community_id = (select private.my_reviewed_community_id()));

grant select on public.review_queue to authenticated;
create policy "reviewers read the queue" on public.review_queue for select to authenticated
  using (community_id = (select private.my_reviewed_community_id()));

grant select (id, community_id, mention_id, reasons, details, created_at)
  on public.reports to authenticated;
create policy "reviewers read reports" on public.reports for select to authenticated
  using (community_id = (select private.my_reviewed_community_id()));

-- people, person_keys, seen_messages, mention_sources, contractor_replies and hidden_neighbors have
-- no policies and no grants: the app can't read them.

-- The only way members see evidence. It runs with its owner's rights on purpose, because members
-- can't read "mentions", so it must filter by community itself. It leaves out every person, user
-- and upload ID, and gives the month instead of the exact time.
create view public.evidence with (security_barrier = true) as
select
  m.id,
  m.contractor_id,
  m.source,
  m.rating,
  m.service,
  m.summary,
  m.praise_tags,
  m.concern_tags,
  date_trunc('month', m.occurred_at at time zone c.timezone)::date as month,
  case when k.verified then r.body end as contractor_reply
from public.mentions m
join public.communities c on c.id = m.community_id
join public.contractors k on k.id = m.contractor_id
left join public.contractor_replies r on r.mention_id = m.id
where m.status = 'counted'
  and m.community_id = (select private.my_community_id());

grant select on public.evidence to authenticated;
