/** Needs `supabase start`, the sample data and a filled-in .env. */
import fs from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';
import { createClient } from '@supabase/supabase-js';
import { joinCommunity, loadMembership } from '@/lib/membership';
import { createBackend } from '@/lib/supabase';

const env = parseEnv(fs.readFileSync(path.resolve(__dirname, '../../../.env'), 'utf8'));
const config = {
  supabaseUrl: env.EXPO_PUBLIC_SUPABASE_URL!,
  supabaseKey: env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
};
const admin = createClient(config.supabaseUrl, env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});

const accounts: string[] = [];

/** Stands in for a phone: its storage outlives any one run of the app. */
function phone() {
  const saved = new Map<string, string>();
  const storage = {
    getItem: (name: string) => saved.get(name) ?? null,
    setItem: (name: string, value: string) => void saved.set(name, value),
    removeItem: (name: string) => void saved.delete(name),
  };
  return {
    openApp: () => createBackend(config, storage),
  };
}

type App = ReturnType<ReturnType<typeof phone>['openApp']>;
async function accountOf(app: App) {
  const { data } = await app.auth.getSession();
  const id = data.session!.user.id;
  if (!accounts.includes(id)) accounts.push(id);
  return id;
}

afterAll(async () => {
  await Promise.all(accounts.map((id) => admin.auth.admin.deleteUser(id)));
});

test('joining lasts through an app restart, and a deleted account is replaced', async () => {
  const device = phone();
  const app = device.openApp();
  expect(await loadMembership(app)).toBeNull();
  const joined = await joinCommunity(app, ' maple-42 ');
  expect(joined).toMatchObject({ community: { name: 'Maple Hollow' }, role: 'member' });
  const first = await accountOf(app);
  await app.auth.stopAutoRefresh();

  const reopened = device.openApp();
  expect(await loadMembership(reopened)).toEqual(joined);
  expect(await accountOf(reopened)).toBe(first);

  await admin.auth.admin.deleteUser(first);
  expect(await loadMembership(reopened)).toBeNull();
  expect(await joinCommunity(reopened, 'MAPLE-42')).toEqual(joined);
  expect(await accountOf(reopened)).not.toBe(first);
  await reopened.auth.stopAutoRefresh();
});

test('wrong codes are refused, then locked out', async () => {
  const app = phone().openApp();
  for (let i = 0; i < 5; i++) {
    await expect(joinCommunity(app, 'WRONG-1')).rejects.toThrow(/didn’t work/);
  }
  await accountOf(app);
  await expect(joinCommunity(app, 'MAPLE-42')).rejects.toThrow(/Wait 15 minutes/);
  expect(await loadMembership(app)).toBeNull();
  await app.auth.stopAutoRefresh();
});

test('the join function refuses callers without a session', async () => {
  const response = await fetch(`${config.supabaseUrl}/functions/v1/join-community`, {
    method: 'POST',
    headers: { apikey: config.supabaseKey },
    body: JSON.stringify({ code: 'MAPLE-42' }),
  });
  expect(response.status).toBe(401);
});
