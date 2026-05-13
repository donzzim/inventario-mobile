import { ApiError } from '@/src/core/api/api-error';
import { emitUnauthorized } from '@/src/core/auth/auth-events';
import { clearAuthStorage, getAccessToken } from '@/src/core/auth/token-storage';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

type RequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  headers?: HeadersInit;
  requiresAuth?: boolean;
};

export class HttpClient {
  constructor(private readonly baseUrl: string) {}

  async request<TResponse>(path: string, options: RequestOptions = {}) {
    const url = this.resolveUrl(path);
    const headers = new Headers(options.headers);

    headers.set('Accept', 'application/json');
    headers.set('X-Requested-With', 'XMLHttpRequest');

    const token = options.requiresAuth === false ? undefined : await getAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const requestInit: RequestInit = {
      method: options.method ?? 'GET',
      headers,
    };

    if (options.body !== undefined) {
      headers.set('Content-Type', 'application/json');
      requestInit.body = JSON.stringify(options.body);
    }

    const response = await fetch(url, requestInit);

    if (response.status === 204) {
      return undefined as TResponse;
    }

    const responseBody = await this.parseResponseBody(response);

    if (!response.ok) {
      if (response.status === 401 && options.requiresAuth !== false) {
        await clearAuthStorage();
        emitUnauthorized();
      }

      throw new ApiError(resolveErrorMessage(responseBody), response.status, responseBody);
    }

    return responseBody as TResponse;
  }

  private resolveUrl(path: string) {
    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    if (!this.baseUrl) {
      throw new ApiError('A URL da API do EGap nao foi configurada.');
    }

    return `${this.baseUrl}/${path.replace(/^\/+/, '')}`;
  }

  private async parseResponseBody(response: Response) {
    const contentType = response.headers.get('content-type') ?? '';

    if (contentType.includes('application/json')) {
      return response.json();
    }

    return response.text();
  }
}

function resolveErrorMessage(responseBody: unknown) {
  if (typeof responseBody === 'object' && responseBody !== null && 'message' in responseBody) {
    const message = (responseBody as { message?: unknown }).message;

    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }

  return 'Falha na comunicacao com a API do EGap.';
}
