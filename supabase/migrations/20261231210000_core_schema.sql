-- Core tables. Rows carry community_id and use composite foreign keys, so nothing can link
-- one community's data to another's.

create extension if not exists pg_trgm with schema extensions;

create type public.trade as enum
  ('plumbing', 'electrical', 'hvac', 'cleaning', 'gardening', 'handyman');
create type public.member_role as enum ('member', 'reviewer');
create type public.license_status as enum ('not_checked', 'active', 'inactive', 'not_found');
create type public.contractor_status as enum ('active', 'unverified');
create type public.upload_status as enum ('queued', 'processing', 'done', 'failed', 'withdrawn');
create type public.mention_source as enum ('group_chat', 'in_app');
create type public.mention_type as enum ('experience', 'recommendation', 'complaint');
create type public.rating as enum
  ('strong_positive', 'mild_positive', 'mixed', 'mild_negative', 'strong_negative');
create type public.mention_status as enum ('counted', 'pending', 'removed');
create type public.queue_kind as enum
  ('unsure_match', 'unsure_reference', 'reported', 'new_business');
create type public.report_reason as enum
  ('different_business', 'factually_wrong', 'private_information');

create table public.communities (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  -- Salted hashes made with extensions.crypt(). A null reviewer hash means nobody can use one.
  invite_code_hash text not null,
  reviewer_code_hash text,
  timezone text not null check (timezone(timezone, timestamptz '2000-01-01 00:00+00') is not null),
  created_at timestamptz not null default now()
);

-- user_id is the primary key: one community per account.
create table public.members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  community_id uuid not null references public.communities (id) on delete cascade,
  role public.member_role not null default 'member',
  joined_at timestamptz not null default now(),
  unique (user_id, community_id)
);
create index on public.members (community_id);

-- "status" says whether a reviewer has approved the listing. "verified" says a reviewer has
-- confirmed the business itself.
create table public.contractors (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities (id) on delete cascade,
  name text not null check (btrim(name) <> '' and length(name) <= 120),
  trade public.trade not null,
  license_status public.license_status not null default 'not_checked',
  verified boolean not null default false,
  status public.contractor_status not null default 'unverified',
  created_at timestamptz not null default now(),
  unique (id, community_id),
  constraint verified_needs_approval check (status = 'active' or not verified)
);
create index on public.contractors (community_id, trade);
create index on public.contractors using gin (name extensions.gin_trgm_ops);

-- Trades beyond the main one in contractors.trade.
create table public.contractor_other_trades (
  contractor_id uuid not null references public.contractors (id) on delete cascade,
  trade public.trade not null,
  primary key (contractor_id, trade)
);

create table public.contractor_aliases (
  contractor_id uuid not null references public.contractors (id) on delete cascade,
  alias text not null check (btrim(alias) <> '' and length(alias) <= 120)
);
create unique index on public.contractor_aliases (contractor_id, lower(alias));
create index on public.contractor_aliases using gin (alias extensions.gin_trgm_ops);

-- A number belongs to one contractor per community, so an exact phone match is never ambiguous.
create table public.contractor_phones (
  contractor_id uuid not null,
  community_id uuid not null,
  phone_e164 text not null check (phone_e164 ~ '^\+[1-9][0-9]{6,14}$'),
  primary key (community_id, phone_e164),
  foreign key (contractor_id, community_id)
    references public.contractors (id, community_id) on delete cascade
);
create index on public.contractor_phones (contractor_id);

-- Pseudonymous chat senders.
create table public.people (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities (id) on delete cascade,
  unique (id, community_id)
);
create index on public.people (community_id);

create table public.person_keys (
  community_id uuid not null,
  sender_hmac text not null check (sender_hmac ~ '^[0-9a-f]{64}$'),
  person_id uuid not null,
  primary key (community_id, sender_hmac),
  foreign key (person_id, community_id)
    references public.people (id, community_id) on delete cascade
);
create index on public.person_keys (person_id);

-- user_id becomes null when the uploader deletes their account; the evidence stays.
create table public.uploads (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities (id) on delete cascade,
  user_id uuid,
  storage_path text,
  status public.upload_status not null default 'queued',
  consent_admin boolean not null check (consent_admin),
  consent_group boolean not null check (consent_group),
  consent_ai boolean not null check (consent_ai),
  consent_ai_provider text not null check (btrim(consent_ai_provider) <> ''),
  mentions_count integer check (mentions_count >= 0),
  matched_count integer check (matched_count >= 0),
  needs_review_count integer check (needs_review_count >= 0),
  new_business_count integer check (new_business_count >= 0),
  error text,
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  unique (id, community_id),
  foreign key (user_id, community_id)
    references public.members (user_id, community_id) on delete set null (user_id)
);
create index on public.uploads (community_id);
create index on public.uploads (user_id);
create index on public.uploads (created_at) where status = 'queued';

-- upload_id is the first upload that contained the message. Withdrawing it forgets the message.
create table public.seen_messages (
  community_id uuid not null,
  message_hash text not null check (message_hash ~ '^[0-9a-f]{64}$'),
  person_id uuid not null,
  upload_id uuid not null,
  sent_at timestamptz not null,
  primary key (community_id, message_hash),
  foreign key (person_id, community_id)
    references public.people (id, community_id) on delete cascade,
  foreign key (upload_id, community_id)
    references public.uploads (id, community_id) on delete cascade
);
create index on public.seen_messages (person_id);
create index on public.seen_messages (upload_id);

create table public.mentions (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities (id) on delete cascade,
  contractor_id uuid,
  person_id uuid,
  user_id uuid,
  upload_id uuid,
  source public.mention_source not null,
  type public.mention_type not null,
  rating public.rating not null,
  firsthand boolean not null,
  service text check (length(service) <= 120),
  summary text check (length(summary) <= 500),
  praise_tags text[] not null default '{}',
  concern_tags text[] not null default '{}',
  occurred_at timestamptz not null,
  status public.mention_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique (id, community_id),
  foreign key (contractor_id, community_id)
    references public.contractors (id, community_id) on delete cascade,
  foreign key (person_id, community_id)
    references public.people (id, community_id) on delete cascade,
  foreign key (user_id, community_id)
    references public.members (user_id, community_id) on delete cascade,
  foreign key (upload_id, community_id)
    references public.uploads (id, community_id) on delete cascade,
  constraint author_matches_source check (
    case source
      when 'group_chat' then
        person_id is not null and upload_id is not null and user_id is null
      when 'in_app' then
        user_id is not null and contractor_id is not null and firsthand
        and person_id is null and upload_id is null
    end
  ),
  constraint counted_needs_contractor check (status <> 'counted' or contractor_id is not null),
  constraint removed_text_is_erased check (
    status <> 'removed'
    or (summary is null and service is null and praise_tags = '{}' and concern_tags = '{}')
  )
);
create unique index one_review_per_user on public.mentions (user_id, contractor_id)
  where source = 'in_app';
create index on public.mentions (community_id);
create index on public.mentions (contractor_id, status);
create index on public.mentions (person_id);
create index on public.mentions (upload_id);

create table public.mention_sources (
  mention_id uuid not null,
  community_id uuid not null,
  message_hash text not null,
  primary key (mention_id, message_hash),
  foreign key (mention_id, community_id)
    references public.mentions (id, community_id) on delete cascade,
  foreign key (community_id, message_hash)
    references public.seen_messages (community_id, message_hash) on delete cascade
);
create index on public.mention_sources (community_id, message_hash);

create table public.review_queue (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null,
  kind public.queue_kind not null,
  mention_id uuid not null,
  candidates jsonb not null default '[]' check (jsonb_typeof(candidates) = 'array'),
  redacted_context text,
  context_expires_at timestamptz,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  foreign key (mention_id, community_id)
    references public.mentions (id, community_id) on delete cascade,
  constraint context_only_when_unsure check (
    redacted_context is null or kind in ('unsure_match', 'unsure_reference')
  ),
  constraint context_expires_within_30_days check (
    redacted_context is null
    or (context_expires_at is not null and context_expires_at <= created_at + interval '30 days')
  ),
  constraint resolved_context_is_erased check (resolved_at is null or redacted_context is null)
);
create unique index one_open_item_per_kind on public.review_queue (mention_id, kind)
  where resolved_at is null;
create index on public.review_queue (community_id, created_at) where resolved_at is null;
create index on public.review_queue (context_expires_at) where redacted_context is not null;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null,
  mention_id uuid not null,
  user_id uuid,
  reasons public.report_reason[] not null check (cardinality(reasons) > 0),
  details text check (length(details) <= 1000),
  created_at timestamptz not null default now(),
  foreign key (mention_id, community_id)
    references public.mentions (id, community_id) on delete cascade,
  foreign key (user_id, community_id)
    references public.members (user_id, community_id) on delete set null (user_id)
);
create index on public.reports (community_id);
create index on public.reports (mention_id);
create index on public.reports (user_id);

-- Posted by a reviewer on a verified contractor's behalf.
create table public.contractor_replies (
  mention_id uuid primary key references public.mentions (id) on delete cascade,
  body text not null check (btrim(body) <> '' and length(body) <= 1000),
  created_at timestamptz not null default now()
);

create table public.hidden_neighbors (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null,
  user_id uuid not null,
  hidden_person_id uuid,
  hidden_user_id uuid,
  created_at timestamptz not null default now(),
  unique nulls not distinct (user_id, hidden_person_id, hidden_user_id),
  foreign key (user_id, community_id)
    references public.members (user_id, community_id) on delete cascade,
  foreign key (hidden_person_id, community_id)
    references public.people (id, community_id) on delete cascade,
  foreign key (hidden_user_id, community_id)
    references public.members (user_id, community_id) on delete cascade,
  constraint hides_exactly_one check (num_nonnulls(hidden_person_id, hidden_user_id) = 1)
);
create index on public.hidden_neighbors (hidden_person_id);
create index on public.hidden_neighbors (hidden_user_id);
