-- Joining with an invite code. Only the join-community Edge Function may call this.

-- crypt() raises an error on a malformed hash, so one bad row would stop everyone from joining.
alter table public.communities
  add constraint invite_code_is_hashed
    check (invite_code_hash ~ '^\$2[abxy]\$[0-9]{2}\$[./A-Za-z0-9]{53}$'),
  add constraint reviewer_code_is_hashed
    check (reviewer_code_hash ~ '^\$2[abxy]\$[0-9]{2}\$[./A-Za-z0-9]{53}$');

-- Failed codes, kept only to limit guessing. In "private", so the API never exposes it.
create table private.failed_joins (
  user_id uuid not null references auth.users (id) on delete cascade,
  failed_at timestamptz not null default now()
);
create index on private.failed_joins (user_id, failed_at);

-- Returns one of: joined, invalid_code, too_many_attempts, other_community, unknown_user.
-- An invite code gives the member role and a reviewer code gives the reviewer role. Entering a code
-- for a community the user is already in can promote them but never demotes them.
create function public.join_community(p_user_id uuid, p_code text)
returns table (result text, community_id uuid, community_name text, role public.member_role)
language plpgsql security definer set search_path = ''
as $$
declare
  community public.communities;
  new_role public.member_role;
  current_member public.members;
begin
  -- The account can be missing when the local database was reset. Locking the row also makes
  -- simultaneous attempts by one account wait their turn, so they can't slip past the limit.
  perform 1 from auth.users u where u.id = p_user_id for update;
  if not found then
    return query select 'unknown_user', null::uuid, null::text, null::public.member_role;
    return;
  end if;

  if (
    select count(*) from private.failed_joins f
    where f.user_id = p_user_id and f.failed_at > now() - interval '15 minutes'
  ) >= 5 then
    return query select 'too_many_attempts', null::uuid, null::text, null::public.member_role;
    return;
  end if;

  select c.* into community from public.communities c
  where c.invite_code_hash = extensions.crypt(p_code, c.invite_code_hash)
    or c.reviewer_code_hash = extensions.crypt(p_code, c.reviewer_code_hash)
  order by c.created_at limit 1;
  if community.id is null then
    insert into private.failed_joins (user_id) values (p_user_id);
    return query select 'invalid_code', null::uuid, null::text, null::public.member_role;
    return;
  end if;
  new_role := case
    when community.reviewer_code_hash = extensions.crypt(p_code, community.reviewer_code_hash) then 'reviewer'
    else 'member'
  end;

  select m.* into current_member from public.members m where m.user_id = p_user_id;
  if current_member.community_id <> community.id then
    return query select 'other_community', null::uuid, null::text, null::public.member_role;
    return;
  end if;

  insert into public.members as m (user_id, community_id, role)
  values (p_user_id, community.id, new_role)
  on conflict (user_id) do update set role = greatest(m.role, excluded.role);

  return query
    select 'joined', community.id, community.name, m.role from public.members m where m.user_id = p_user_id;
end $$;

revoke all on function public.join_community(uuid, text) from public, anon, authenticated;
grant execute on function public.join_community(uuid, text) to service_role;
