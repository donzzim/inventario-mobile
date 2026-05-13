type LaravelEnvelope<T> = {
  data?: T;
};

export function unwrapApiData<T>(response: T | LaravelEnvelope<T>): T {
  if (isObject(response) && 'data' in response) {
    return (response as LaravelEnvelope<T>).data as T;
  }

  return response as T;
}

export function asArray<T>(value: T[] | { data?: T[] } | undefined): T[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  return Array.isArray(value.data) ? value.data : [];
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
