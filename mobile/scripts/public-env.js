const fs = require('node:fs');
const { parseEnv } = require('node:util');

/**
 * Reads the shared .env at the repository root, keeping only EXPO_PUBLIC_ values.
 * The same file holds server secrets, which must never reach the app bundler.
 * @param {string} envPath
 * @returns {Record<string, string>}
 */
function readPublicEnv(envPath) {
  if (!fs.existsSync(envPath)) return {};
  const parsed = parseEnv(fs.readFileSync(envPath, 'utf8'));
  return Object.fromEntries(
    Object.entries(parsed).flatMap(([name, value]) =>
      name.startsWith('EXPO_PUBLIC_') && value !== undefined ? [[name, value]] : [],
    ),
  );
}

/**
 * Values already set in the environment win over the file.
 * @param {string} envPath
 * @param {Record<string, string | undefined>} target
 */
function applyPublicEnv(envPath, target = process.env) {
  for (const [name, value] of Object.entries(readPublicEnv(envPath))) {
    target[name] ??= value;
  }
}

module.exports = { readPublicEnv, applyPublicEnv };
