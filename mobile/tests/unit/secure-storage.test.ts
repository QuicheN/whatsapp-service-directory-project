import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { secureStorage } from '@/lib/secure-storage';

const mockFiles = new Map<string, string>();
const mockKeychain = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (name: string) => mockFiles.get(name) ?? null),
    setItem: jest.fn(async (name: string, value: string) => void mockFiles.set(name, value)),
    removeItem: jest.fn(async (name: string) => void mockFiles.delete(name)),
  },
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (name: string) => mockKeychain.get(name) ?? null),
  setItemAsync: jest.fn(async (name: string, value: string) => void mockKeychain.set(name, value)),
}));
// Real AES-GCM from Node, behind the same functions expo-crypto offers.
jest.mock('expo-crypto', () => {
  const crypto = jest.requireActual<typeof import('node:crypto')>('node:crypto');
  const key = (bytes: Buffer) => ({ raw: bytes, encoded: async () => bytes.toString('base64') });
  return {
    AESEncryptionKey: {
      generate: async () => key(crypto.randomBytes(32)),
      import: async (text: string) => key(Buffer.from(text, 'base64')),
    },
    AESSealedData: { fromCombined: (text: string) => Buffer.from(text, 'base64') },
    aesEncryptAsync: async (plain: Uint8Array, { raw }: { raw: Buffer }) => {
      const iv = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv('aes-256-gcm', raw, iv);
      const sealed = Buffer.concat([iv, cipher.update(plain), cipher.final(), cipher.getAuthTag()]);
      return { combined: async () => sealed.toString('base64') };
    },
    aesDecryptAsync: async (sealed: Buffer, { raw }: { raw: Buffer }) => {
      const decipher = crypto.createDecipheriv('aes-256-gcm', raw, sealed.subarray(0, 12));
      decipher.setAuthTag(sealed.subarray(-16));
      return new Uint8Array(
        Buffer.concat([decipher.update(sealed.subarray(12, -16)), decipher.final()]),
      );
    },
  };
});

beforeEach(() => {
  jest.clearAllMocks();
  mockFiles.clear();
  mockKeychain.clear();
});

test('a saved session is read back, including accents and emoji', async () => {
  const session = JSON.stringify({ token: 'secret-token', name: 'José 🏡', pad: 'x'.repeat(5000) });
  await secureStorage.setItem('session', session);
  expect(await secureStorage.getItem('session')).toBe(session);
});

test('ordinary storage never holds the session in readable form', async () => {
  await secureStorage.setItem('session', 'secret-token');
  const stored = mockFiles.get('session')!;
  expect(stored).not.toContain('secret-token');
  expect(Buffer.from(stored, 'base64').toString()).not.toContain('secret-token');
});

test('one key is reused, so earlier values stay readable', async () => {
  await secureStorage.setItem('a', '1');
  await secureStorage.setItem('b', '2');
  expect(SecureStore.setItemAsync).toHaveBeenCalledTimes(1);
  expect(await secureStorage.getItem('a')).toBe('1');
});

test('saves that happen together share one key', async () => {
  await Promise.all([secureStorage.setItem('a', '1'), secureStorage.setItem('b', '2')]);
  expect(await secureStorage.getItem('a')).toBe('1');
  expect(await secureStorage.getItem('b')).toBe('2');
});

test.each([
  ['nothing was saved', () => {}],
  ['the key is gone', () => mockKeychain.clear()],
  ['the saved data is damaged', () => mockFiles.set('session', 'AAAA')],
  ['the key changed', () => mockKeychain.set('porchlight.session-key', 'A'.repeat(43) + '=')],
])('it reads as signed out when %s', async (reason, damage) => {
  if (reason !== 'nothing was saved') await secureStorage.setItem('session', 'secret-token');
  damage();
  expect(await secureStorage.getItem('session')).toBeNull();
});

test('removing a session deletes it', async () => {
  await secureStorage.setItem('session', 'secret-token');
  await secureStorage.removeItem('session');
  expect(AsyncStorage.removeItem).toHaveBeenCalledWith('session');
  expect(await secureStorage.getItem('session')).toBeNull();
});
