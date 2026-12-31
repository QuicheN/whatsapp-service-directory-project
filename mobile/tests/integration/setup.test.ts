/** Needs `supabase start` and a filled-in .env. */
import fs from 'node:fs';
import path from 'node:path';
import { checkBackend } from '@/lib/backend';
import { readChatExport } from '@/lib/chat-export';
import { readConfig } from '@/lib/config';
import { readPublicEnv } from '@/scripts/public-env';

const publicEnv = readPublicEnv(path.resolve(__dirname, '../../../.env'));

test('the app reaches local Supabase with the settings in .env', async () => {
  const config = readConfig({
    url: publicEnv.EXPO_PUBLIC_SUPABASE_URL,
    key: publicEnv.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  await expect(checkBackend(config)).resolves.toBeUndefined();
});

test('an iPhone export zip is read from disk without its photo', () => {
  const zip = fs.readFileSync(path.resolve(__dirname, '../fixtures/whatsapp-iphone.zip'));
  const text = readChatExport(new Uint8Array(zip));
  expect(text).toContain('Luis Plumbing fixed our water heater');
  expect(text).not.toContain('not a real photo');
});
