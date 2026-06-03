import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const WEB_PREFIX = 'cinema_v3_';

export const tokenStore = {
  async getItemAsync(key) {
    if (Platform.OS === 'web') {
      return globalThis.localStorage?.getItem(`${WEB_PREFIX}${key}`) ?? null;
    }

    return SecureStore.getItemAsync(key);
  },

  async setItemAsync(key, value) {
    if (Platform.OS === 'web') {
      globalThis.localStorage?.setItem(`${WEB_PREFIX}${key}`, value);
      return;
    }

    return SecureStore.setItemAsync(key, value);
  },

  async deleteItemAsync(key) {
    if (Platform.OS === 'web') {
      globalThis.localStorage?.removeItem(`${WEB_PREFIX}${key}`);
      return;
    }

    return SecureStore.deleteItemAsync(key);
  },
};