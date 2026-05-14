import { appConfig } from '@/src/config/env';
import { ApiError } from '@/src/core/api/api-error';
import { unwrapApiData } from '@/src/core/api/api-response';
import { apiEndpoints } from '@/src/core/api/endpoints';
import { HttpClient } from '@/src/core/api/http-client';
import { mapApiSector, mapApiUser } from '@/src/domain/patrimonio/api-mappers';
import { AuthSession, Sector, User } from '@/src/domain/patrimonio/types';

type LoginInput = {
  username: string;
  password: string;
};

type AuthResponse = {
  success?: boolean;
  message?: string;
  token?: string;
  access_token?: string;
  usuario?: unknown;
  user?: unknown;
  lotacao?: unknown;
  setor?: unknown;
  sector?: unknown;
};

export type AuthGateway = {
  login(input: LoginInput): Promise<AuthSession>;
  me(): Promise<{ usuario: User; setor: Sector }>;
  logout(): Promise<void>;
};

class HttpAuthGateway implements AuthGateway {
  constructor(private readonly httpClient: HttpClient) {}

  async login(input: LoginInput) {
    const response = await this.httpClient.request<AuthResponse>(apiEndpoints.auth.login, {
      method: 'POST',
      body: {
        username: input.username,
        password: input.password,
      },
      requiresAuth: false,
    });
    const payload = unwrapApiData(response);

    if (payload.success === false) {
      throw new ApiError(payload.message ?? 'Usuario ou senha invalidos.', 401, payload);
    }

    const token = payload.token ?? payload.access_token ?? '';
    const userPayload = payload.usuario ?? payload.user;
    const userRecord = asRecord(userPayload);
    const setorPayload =
      payload.lotacao ??
      payload.setor ??
      payload.sector ??
      userRecord?.lotacao ??
      userRecord?.setor ??
      userRecord?.sector;

    return {
      token,
      usuario: mapApiUser(userPayload),
      setor: mapApiSector(setorPayload),
    };
  }

  async me() {
    const response = await this.httpClient.request<AuthResponse>(apiEndpoints.auth.me);
    const payload = unwrapApiData(response);

    return {
      usuario: mapApiUser(payload.usuario ?? payload.user),
      setor: mapApiSector(payload.setor ?? payload.sector),
    };
  }

  async logout() {
    // Limite de API reservado para um futuro POST /auth/logout.
    await Promise.resolve();
  }
}

class MockAuthGateway implements AuthGateway {
  async login() {
    const session: AuthSession = {
      token: 'mock-token',
      usuario: {
        id: 'usuario-mock',
        nome: 'Usuario de homologacao',
        name: 'Usuario de homologacao',
        login: 'homologacao',
        username: 'homologacao',
        email: 'homologacao@example.test',
        setorId: 'setor-2vcrim',
        setorNome: '2a Vara Criminal de Vitoria',
      },
      setor: {
        id: 'setor-2vcrim',
        nome: '2a Vara Criminal de Vitoria',
        sigla: '2VCRIM',
      },
    };

    return session;
  }

  async me() {
    const session = await this.login();

    return {
      usuario: session.usuario,
      setor: session.setor,
    };
  }

  async logout() {
    await Promise.resolve();
  }
}

export const authGateway: AuthGateway = appConfig.useMockApi
  ? new MockAuthGateway()
  : new HttpAuthGateway(new HttpClient(appConfig.apiBaseUrl));

export function login(login: string, senha: string) {
  return authGateway.login({ username: login, password: senha });
}

export function me() {
  return authGateway.me();
}

export function logout() {
  return authGateway.logout();
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : undefined;
}
