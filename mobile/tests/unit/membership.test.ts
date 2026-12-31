import {
  AuthApiError,
  AuthRetryableFetchError,
  FunctionsFetchError,
  FunctionsHttpError,
} from '@supabase/supabase-js';
import { joinCommunity, loadMembership } from '@/lib/membership';
import type { Backend } from '@/lib/supabase';

const membership = { community: { id: '1', name: 'Maple Hollow' }, role: 'member' };
const session = { access_token: 'token' };
const refused = (status: number, error?: string) => ({
  data: null,
  error: new FunctionsHttpError({ status, json: async () => ({ error }) }),
});

function fakeBackend({
  saved = session as object | null,
  sessionError = null as Error | null,
  signInError = null as Error | null,
  row = { data: membership, error: null, status: 200 } as object,
  answers = [{ data: membership, error: null }] as object[],
} = {}) {
  const invoke = jest.fn();
  answers.forEach((answer) => invoke.mockResolvedValueOnce(answer));
  const auth = {
    getSession: jest.fn(async () => ({ data: { session: saved }, error: sessionError })),
    signInAnonymously: jest.fn(async () => ({ error: signInError })),
    signOut: jest.fn(async () => ({ error: null })),
  };
  const query = { select: () => ({ maybeSingle: async () => row }) };
  const backend = { auth, from: () => query, functions: { invoke } } as unknown as Backend;
  return { backend, auth, invoke };
}

describe('joining', () => {
  test('the first time creates an anonymous account', async () => {
    const { backend, auth, invoke } = fakeBackend({ saved: null });
    await expect(joinCommunity(backend, 'MAPLE-42')).resolves.toEqual(membership);
    expect(auth.signInAnonymously).toHaveBeenCalledTimes(1);
    expect(invoke).toHaveBeenCalledWith('join-community', { body: { code: 'MAPLE-42' } });
  });

  test('a saved account is reused', async () => {
    const { backend, auth } = fakeBackend();
    await joinCommunity(backend, 'MAPLE-42');
    expect(auth.signInAnonymously).not.toHaveBeenCalled();
  });

  test('a saved account that no longer exists is replaced', async () => {
    const answers = [refused(401, 'unknown_user'), { data: membership, error: null }];
    const { backend, auth, invoke } = fakeBackend({ answers });
    await expect(joinCommunity(backend, 'MAPLE-42')).resolves.toEqual(membership);
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(auth.signInAnonymously).toHaveBeenCalledTimes(1);
    expect(invoke).toHaveBeenCalledTimes(2);
  });

  test('an empty code is caught before anything is sent', async () => {
    const { backend, auth } = fakeBackend();
    await expect(joinCommunity(backend, '  ')).rejects.toThrow('Enter your community invite code.');
    expect(auth.getSession).not.toHaveBeenCalled();
  });

  test.each([
    ['a wrong code', refused(422, 'invalid_code'), /didn’t work/],
    ['too many tries', refused(429, 'too_many_attempts'), /Wait 15 minutes/],
    ['another community', refused(409, 'other_community'), /different community/],
    ['a server fault', refused(500), /Something went wrong/],
    ['no connection', { data: null, error: new FunctionsFetchError({}) }, /Can’t reach/],
  ])('%s is explained', async (_, answer, message) => {
    const { backend } = fakeBackend({ answers: [answer] });
    await expect(joinCommunity(backend, 'X')).rejects.toThrow(message);
  });

  test.each([
    ['no connection', new AuthRetryableFetchError('offline', 0), /Can’t reach/],
    ['a crowd', new AuthApiError('limit', 429, 'over_request_rate_limit'), /Too many people/],
    ['a fault', new AuthApiError('broken', 500, undefined), /Something went wrong/],
  ])('%s while creating the account is explained', async (_, signInError, message) => {
    const { backend } = fakeBackend({ saved: null, signInError });
    await expect(joinCommunity(backend, 'X')).rejects.toThrow(message);
  });

  test('being offline does not discard the saved account', async () => {
    const sessionError = new AuthRetryableFetchError('offline', 0);
    const { backend, auth } = fakeBackend({ saved: null, sessionError });
    await expect(joinCommunity(backend, 'X')).rejects.toThrow(/Can’t reach/);
    expect(auth.signOut).not.toHaveBeenCalled();
  });
});

describe('loading', () => {
  test.each([
    ['a member', {}, membership],
    ['someone new', { saved: null }, null],
    ['an account that never joined', { row: { data: null, error: null, status: 200 } }, null],
    ['a rejected session', { row: { data: null, error: {}, status: 401 } }, null],
  ])('%s', async (_, options, expected) => {
    await expect(loadMembership(fakeBackend(options).backend)).resolves.toEqual(expected);
  });

  test.each([
    ['offline', { row: { data: null, error: {}, status: 0 } }, /Can’t reach/],
    ['a fault', { row: { data: null, error: {}, status: 500 } }, /Something went wrong/],
    [
      'offline with an expired session',
      { saved: null, sessionError: new AuthRetryableFetchError('offline', 0) },
      /Can’t reach/,
    ],
  ])('%s is a problem, not "signed out"', async (_, options, message) => {
    await expect(loadMembership(fakeBackend(options).backend)).rejects.toThrow(message);
  });
});
