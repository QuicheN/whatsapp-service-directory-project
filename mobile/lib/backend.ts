import type { AppConfig } from './config';

export class BackendError extends Error {}

const TIMEOUT_MS = 8_000;

/** Resolves when the backend answers; otherwise throws with advice the user can act on. */
export async function checkBackend(
  { supabaseUrl, supabaseKey }: AppConfig,
  fetcher: typeof fetch = fetch,
  timeoutMs = TIMEOUT_MS,
): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetcher(`${supabaseUrl}/functions/v1/health`, {
      headers: { apikey: supabaseKey },
      signal: controller.signal,
    });
  } catch {
    throw new BackendError(
      `No answer from ${supabaseUrl}. Check that the phone and laptop are on the same network and that Supabase is running.`,
    );
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) throw new BackendError(`The backend answered with error ${response.status}.`);
}
