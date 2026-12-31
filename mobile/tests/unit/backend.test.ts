import { BackendError, checkBackend } from '@/lib/backend';

const config = { supabaseUrl: 'http://192.0.2.10:54321', supabaseKey: 'sb_publishable_test' };

test('a healthy backend passes and gets the publishable key', async () => {
  const fetcher = jest.fn().mockResolvedValue({ ok: true, status: 200 });
  await expect(checkBackend(config, fetcher)).resolves.toBeUndefined();
  expect(fetcher).toHaveBeenCalledWith(
    'http://192.0.2.10:54321/functions/v1/health',
    expect.objectContaining({ headers: { apikey: config.supabaseKey } }),
  );
});

test('a network failure explains what to check', async () => {
  const fetcher = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
  await expect(checkBackend(config, fetcher)).rejects.toThrow(/same network/);
});

test('an error status is reported', async () => {
  const fetcher = jest.fn().mockResolvedValue({ ok: false, status: 503 });
  await expect(checkBackend(config, fetcher)).rejects.toThrow(
    new BackendError('The backend answered with error 503.'),
  );
});

test('a backend that never answers times out', async () => {
  const fetcher = ((_url: string, init: RequestInit) =>
    new Promise((_, reject) => {
      init.signal?.addEventListener('abort', () => reject(new Error('aborted')));
    })) as typeof fetch;
  await expect(checkBackend(config, fetcher, 5)).rejects.toThrow(/No answer/);
});
