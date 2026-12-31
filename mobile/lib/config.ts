export type AppConfig = { supabaseUrl: string; supabaseKey: string };

type PublicEnv = { url: string | undefined; key: string | undefined };

export class ConfigError extends Error {}

/** Expo replaces these names at build time, so each must be written out in full. */
const bundledEnv = (): PublicEnv => ({
  url: process.env.EXPO_PUBLIC_SUPABASE_URL,
  key: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});

export function readConfig(env: PublicEnv = bundledEnv()): AppConfig {
  const url = env.url?.trim();
  const key = env.key?.trim();
  const missing = [
    !url && 'EXPO_PUBLIC_SUPABASE_URL',
    !key && 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  ].filter(Boolean);
  if (!url || !key) {
    throw new ConfigError(
      `Missing ${missing.join(' and ')}. Set it in the .env file at the project root, then restart Expo.`,
    );
  }
  if (!/^https?:\/\/[^/]/.test(url)) {
    throw new ConfigError('EXPO_PUBLIC_SUPABASE_URL must start with http:// or https://.');
  }
  return { supabaseUrl: url.replace(/\/+$/, ''), supabaseKey: key };
}
