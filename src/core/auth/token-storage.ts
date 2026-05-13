import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'egap.mobile.access-token';
const USER_SNAPSHOT_KEY = 'egap.mobile.user';
const SECTOR_SNAPSHOT_KEY = 'egap.mobile.sector';

type SessionSnapshot = {
  usuario?: unknown;
  setor?: unknown;
};

export async function getAccessToken() {
  if (Platform.OS === 'web') {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function setAccessToken(token: string) {
  if (Platform.OS === 'web') {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
    return;
  }

  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
}

export async function clearAccessToken() {
  if (Platform.OS === 'web') {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
}

export async function getSessionSnapshot(): Promise<SessionSnapshot> {
  const [usuario, setor] = await Promise.all([
    getStoredJson(USER_SNAPSHOT_KEY),
    getStoredJson(SECTOR_SNAPSHOT_KEY),
  ]);

  return { usuario, setor };
}

export async function setSessionSnapshot(snapshot: SessionSnapshot) {
  await Promise.all([
    setStoredJson(USER_SNAPSHOT_KEY, snapshot.usuario),
    setStoredJson(SECTOR_SNAPSHOT_KEY, snapshot.setor),
  ]);
}

export async function clearAuthStorage() {
  await Promise.all([
    removeItem(ACCESS_TOKEN_KEY),
    removeItem(USER_SNAPSHOT_KEY),
    removeItem(SECTOR_SNAPSHOT_KEY),
  ]);
}

async function getStoredJson(key: string) {
  const value = await getItem(key);

  if (!value) {
    return undefined;
  }

  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

async function setStoredJson(key: string, value: unknown) {
  if (value === undefined || value === null) {
    await removeItem(key);
    return;
  }

  await setItem(key, JSON.stringify(value));
}

async function getItem(key: string) {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }

  return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string) {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
    return;
  }

  await SecureStore.setItemAsync(key, value);
}

async function removeItem(key: string) {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
    return;
  }

  await SecureStore.deleteItemAsync(key);
}
