import AsyncStorage from '@react-native-async-storage/async-storage';
import { aesDecryptAsync, aesEncryptAsync, AESEncryptionKey, AESSealedData } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

/**
 * Storage for the sign-in session. Secure storage only holds small values, so it keeps an
 * encryption key, and the encrypted session goes in ordinary storage.
 */
const KEY_NAME = 'porchlight.session-key';

async function loadKey(): Promise<AESEncryptionKey | null> {
  const saved = await SecureStore.getItemAsync(KEY_NAME);
  return saved ? AESEncryptionKey.import(saved, 'base64') : null;
}

let creating: Promise<AESEncryptionKey> | null = null;
/** Saves that happen together share one new key; a second key would make the first save unreadable. */
function keyForSaving(): Promise<AESEncryptionKey> {
  creating ??= loadKey()
    .catch(() => null)
    .then((key) => key ?? createKey())
    .finally(() => {
      creating = null;
    });
  return creating;
}

async function createKey(): Promise<AESEncryptionKey> {
  const key = await AESEncryptionKey.generate();
  await SecureStore.setItemAsync(KEY_NAME, await key.encoded('base64'), {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
  return key;
}

export const secureStorage = {
  async getItem(name: string): Promise<string | null> {
    const sealed = await AsyncStorage.getItem(name);
    if (!sealed) return null;
    try {
      const key = await loadKey();
      if (!key) return null;
      const bytes = await aesDecryptAsync(AESSealedData.fromCombined(sealed), key);
      return new TextDecoder().decode(bytes);
    } catch {
      // Unreadable, for example after the phone was restored from a backup. Same as signed out.
      return null;
    }
  },

  async setItem(name: string, value: string): Promise<void> {
    const key = await keyForSaving();
    const sealed = await aesEncryptAsync(new TextEncoder().encode(value), key);
    await AsyncStorage.setItem(name, await sealed.combined('base64'));
  },

  async removeItem(name: string): Promise<void> {
    await AsyncStorage.removeItem(name);
  },
};
