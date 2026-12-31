import { withTimeout } from '@/lib/supabase';

/** Never answers, but stops when told to, like a request to an unreachable laptop. */
const silent = jest.fn(
  (_: unknown, init?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
    }),
) as unknown as jest.MockedFunction<typeof fetch>;

test('an answer in time is passed through', async () => {
  const answer = { ok: true } as Response;
  await expect(withTimeout(async () => answer, 50)('http://x/rest/v1/a')).resolves.toBe(answer);
});

test('a request without an answer is stopped', async () => {
  await expect(withTimeout(silent, 5)('http://x/rest/v1/a')).rejects.toThrow('aborted');
});

test('the caller can still cancel a request', async () => {
  const caller = new AbortController();
  const request = withTimeout(silent, 60_000)('http://x/rest/v1/a', { signal: caller.signal });
  caller.abort();
  await expect(request).rejects.toThrow('aborted');
});

test('file transfers have no time limit', async () => {
  const fetcher = jest.fn(async () => ({ ok: true }) as Response);
  await withTimeout(fetcher, 5)('http://x/storage/v1/object/a', { method: 'POST' });
  expect(fetcher).toHaveBeenCalledWith('http://x/storage/v1/object/a', { method: 'POST' });
});
