import Constants from 'expo-constants';

type ExpoExtra = {
  apiUrl?: string;
  egapApiUrl?: string;
  useMockApi?: boolean | string;
};

const extra = Constants.expoConfig?.extra as ExpoExtra | undefined;

function normalizeBaseUrl(value?: string) {
  return value?.trim().replace(/\/+$/, '') ?? '';
}

function readBoolean(value: unknown, fallback: boolean) {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    return ['1', 'true', 'yes', 'sim'].includes(value.trim().toLowerCase());
  }

  return fallback;
}

const apiBaseUrl = normalizeBaseUrl(
  process.env.EXPO_PUBLIC_API_URL ??
    process.env.EXPO_PUBLIC_EGAP_API_URL ??
    extra?.apiUrl ??
    extra?.egapApiUrl
);

export const appConfig = {
  apiBaseUrl,
  useMockApi: readBoolean(process.env.EXPO_PUBLIC_USE_MOCK_API ?? extra?.useMockApi, apiBaseUrl.length === 0),
};
