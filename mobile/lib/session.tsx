import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { readConfig } from './config';
import { joinCommunity, loadMembership, type Membership } from './membership';
import { secureStorage } from './secure-storage';
import { type Backend, createBackend } from './supabase';

type Status =
  | { state: 'loading' }
  | { state: 'failed'; message: string }
  | { state: 'ready'; membership: Membership | null };

type Session = {
  status: Status;
  join: (code: string) => Promise<void>;
  retry: () => void;
};

const SessionContext = createContext<Session | null>(null);

let shared: Backend | undefined;
/** Created on first use, so a missing setting shows a message instead of crashing at launch. */
export const getBackend = (): Backend => (shared ??= createBackend(readConfig(), secureStorage));

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    (async () => {
      try {
        const membership = await loadMembership(getBackend());
        if (current) setStatus({ state: 'ready', membership });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Something went wrong.';
        if (current) setStatus({ state: 'failed', message });
      }
    })();
    return () => {
      current = false;
    };
  }, [attempt]);

  // Renew the session only while the app is open.
  const ready = status.state === 'ready';
  useEffect(() => {
    if (!ready) return;
    const { auth } = getBackend();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') auth.startAutoRefresh();
      else auth.stopAutoRefresh();
    });
    return () => subscription.remove();
  }, [ready]);

  const join = useCallback(async (code: string) => {
    const membership = await joinCommunity(getBackend(), code);
    setStatus({ state: 'ready', membership });
  }, []);

  const retry = useCallback(() => {
    setStatus({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return (
    <SessionContext.Provider value={{ status, join, retry }}>{children}</SessionContext.Provider>
  );
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession must be used inside SessionProvider.');
  return session;
}

/** For screens that only members can open. */
export function useMembership(): Membership | null {
  const { status } = useSession();
  return status.state === 'ready' ? status.membership : null;
}
