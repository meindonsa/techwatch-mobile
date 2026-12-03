import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Stockage clé/valeur chiffré (Keychain iOS, Keystore Android) via expo-secure-store.
 * Sur le web, SecureStore n'existe pas : on retombe sur localStorage (usage dev uniquement).
 * Aucune fonction ne lève : un échec de stockage ne doit pas casser l'app.
 */

const isWeb = Platform.OS === 'web';

export async function getItem(key: string): Promise<string | null> {
  try {
    if (isWeb) return globalThis.localStorage?.getItem(key) ?? null;
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    console.warn(`[storage] lecture de « ${key} » impossible`, error);
    return null;
  }
}

export async function setItem(key: string, value: string): Promise<void> {
  try {
    if (isWeb) {
      globalThis.localStorage?.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
  } catch (error) {
    console.warn(`[storage] écriture de « ${key} » impossible`, error);
  }
}

export async function removeItem(key: string): Promise<void> {
  try {
    if (isWeb) {
      globalThis.localStorage?.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.warn(`[storage] suppression de « ${key} » impossible`, error);
  }
}
