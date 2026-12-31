import { createClient, type SupabaseClient, type SupportedStorage } from '@supabase/supabase-js';
import type { AppConfig } from './config';
import type { Database } from './database.types';

export type Backend = SupabaseClient<Database>;

const TIMEOUT_MS = 10_000;

/** Gives up on requests that get no answer, so an unreachable laptop doesn't freeze the app. */
export function withTimeout(fetcher: typeof fetch = fetch, timeoutMs = TIMEOUT_MS): typeof fetch {
  return async (input, init) => {
    // Files can take longer than any fixed limit.
    if (String(input).includes('/storage/v1/')) return fetcher(input, init);
    const controller = new AbortController();
    const abort = () => controller.abort();
    init?.signal?.addEventListener('abort', abort);
    const timer = setTimeout(abort, timeoutMs);
    try {
      return await fetcher(input, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timer);
      init?.signal?.removeEventListener('abort', abort);
    }
  };
}

export function createBackend(config: AppConfig, storage: SupportedStorage): Backend {
  return createClient<Database>(config.supabaseUrl, config.supabaseKey, {
    auth: { storage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
    global: { fetch: withTimeout() },
  });
}
