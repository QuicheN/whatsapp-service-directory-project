import { ConfigError, readConfig } from '@/lib/config';

const valid = { url: 'http://192.0.2.10:54321', key: 'sb_publishable_test' };

test('valid settings load', () => {
  expect(readConfig(valid)).toEqual({ supabaseUrl: valid.url, supabaseKey: valid.key });
});

test('trailing slash is removed from the url', () => {
  expect(readConfig({ ...valid, url: `${valid.url}/` }).supabaseUrl).toBe(valid.url);
});

test.each([
  [{ ...valid, url: undefined }, /EXPO_PUBLIC_SUPABASE_URL\. Set it/],
  [{ ...valid, key: '  ' }, /EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY\. Set it/],
  [{ url: '', key: '' }, /EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY/],
])('a missing setting is named in the error', (env, message) => {
  expect(() => readConfig(env)).toThrow(ConfigError);
  expect(() => readConfig(env)).toThrow(message);
});

test('a url without http is rejected', () => {
  expect(() => readConfig({ ...valid, url: '192.0.2.10:54321' })).toThrow(/must start with http/);
});
