import {
  FunctionsHttpError,
  isAuthApiError,
  isAuthRetryableFetchError,
} from '@supabase/supabase-js';
import type { Database } from './database.types';
import type { Backend } from './supabase';

export type Membership = {
  community: { id: string; name: string };
  role: Database['public']['Enums']['member_role'];
};

/** Its message can be shown to the user. */
export class MembershipError extends Error {}

const MESSAGES: Record<string, string> = {
  missing_code: 'Enter your community invite code.',
  invalid_code: 'That code didn’t work. Check it with the neighbor who shared it.',
  too_many_attempts: 'Too many tries. Wait 15 minutes, then try again.',
  other_community: 'You already belong to a different community.',
};
const UNREACHABLE =
  'Can’t reach Porchlight. Check your connection and that you’re on the right network.';
const UNEXPECTED = 'Something went wrong. Please try again.';

/** The signed-in person's community, or null if they haven't joined one. */
export async function loadMembership(backend: Backend): Promise<Membership | null> {
  const { data: auth, error: authError } = await backend.auth.getSession();
  if (authError && isAuthRetryableFetchError(authError)) throw new MembershipError(UNREACHABLE);
  if (!auth.session) return null;

  const { data, error, status } = await backend
    .from('members')
    .select('role, community:communities(id, name)')
    .maybeSingle();
  // The backend no longer accepts this session, for example after the local database was reset.
  if (status === 401) return null;
  if (error) throw new MembershipError(status === 0 ? UNREACHABLE : UNEXPECTED);
  return data;
}

async function signInAgain(backend: Backend): Promise<void> {
  await backend.auth.signOut({ scope: 'local' });
  const { error } = await backend.auth.signInAnonymously();
  if (!error) return;
  if (isAuthApiError(error) && error.status === 429) {
    throw new MembershipError('Too many people are joining right now. Try again in a few minutes.');
  }
  throw new MembershipError(isAuthRetryableFetchError(error) ? UNREACHABLE : UNEXPECTED);
}

/** Joins with an invite code, creating an anonymous account the first time. */
export async function joinCommunity(backend: Backend, code: string): Promise<Membership> {
  if (!code.trim()) throw new MembershipError(MESSAGES.missing_code);

  const { data: auth, error: authError } = await backend.auth.getSession();
  if (authError && isAuthRetryableFetchError(authError)) throw new MembershipError(UNREACHABLE);
  if (!auth.session) await signInAgain(backend);

  let { data, error } = await sendCode(backend, code);
  if (error instanceof FunctionsHttpError && error.context.status === 401) {
    // The saved account no longer exists, so start over with a new one.
    await signInAgain(backend);
    ({ data, error } = await sendCode(backend, code));
  }
  if (data) return data;
  if (!(error instanceof FunctionsHttpError)) throw new MembershipError(UNREACHABLE);
  const body = await error.context.json().catch(() => null);
  throw new MembershipError(MESSAGES[body?.error] ?? UNEXPECTED);
}

const sendCode = (backend: Backend, code: string) =>
  backend.functions.invoke<Membership>('join-community', { body: { code } });
