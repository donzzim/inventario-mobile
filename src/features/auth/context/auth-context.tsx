import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { ApiError } from '@/src/core/api/api-error';
import { subscribeUnauthorized } from '@/src/core/auth/auth-events';
import {
  clearAuthStorage,
  getAccessToken,
  setAccessToken,
  setSessionSnapshot,
} from '@/src/core/auth/token-storage';
import { Sector, User } from '@/src/domain/patrimonio/types';
import { authGateway } from '@/src/features/auth/api/auth-api';

type AuthContextValue = {
  user: User | null;
  setor: Sector | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn(login: string, senha: string): Promise<void>;
  signOut(): Promise<void>;
  refreshUser(): Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [setor, setSetor] = useState<Sector | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const resetLocalSession = useCallback(async () => {
    await clearAuthStorage();
    setToken(null);
    setUser(null);
    setSetor(null);
  }, []);

  const persistSession = useCallback(async (nextToken: string, nextUser: User, nextSetor: Sector) => {
    await setAccessToken(nextToken);
    await setSessionSnapshot({
      usuario: nextUser,
      setor: nextSetor,
    });
    setToken(nextToken);
    setUser(nextUser);
    setSetor(nextSetor);
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = await getAccessToken();

    if (!storedToken) {
      await resetLocalSession();
      return;
    }

    setIsLoading(true);

    try {
      const payload = await authGateway.me();
      await persistSession(storedToken, payload.usuario, payload.setor);
    } catch (err) {
      await resetLocalSession();
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [persistSession, resetLocalSession]);

  const signIn = useCallback(
    async (login: string, senha: string) => {
      const normalizedLogin = login.trim();

      if (!normalizedLogin || !senha) {
        throw new Error('Informe login e senha.');
      }

      try {
        const session = await authGateway.login({
          login: normalizedLogin,
          senha,
        });
        await persistSession(session.token, session.usuario, session.setor);
      } catch (err) {
        throw new Error(resolveAuthErrorMessage(err));
      }
    },
    [persistSession]
  );

  const signOut = useCallback(async () => {
    try {
      await authGateway.logout();
    } finally {
      await resetLocalSession();
    }
  }, [resetLocalSession]);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const storedToken = await getAccessToken();

        if (!storedToken) {
          await resetLocalSession();
          return;
        }

        const payload = await authGateway.me();

        if (!isMounted) {
          return;
        }

        await persistSession(storedToken, payload.usuario, payload.setor);
      } catch {
        if (isMounted) {
          await resetLocalSession();
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [persistSession, resetLocalSession]);

  useEffect(() => {
    return subscribeUnauthorized(() => {
      void resetLocalSession();
    });
  }, [resetLocalSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      setor,
      token,
      isLoading,
      isAuthenticated: Boolean(token && user),
      signIn,
      signOut,
      refreshUser,
    }),
    [isLoading, refreshUser, setor, signIn, signOut, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }

  return value;
}

function resolveAuthErrorMessage(err: unknown) {
  if (err instanceof ApiError) {
    const message = err.message.toLowerCase();

    if (err.status === 401 && message.includes('inativo')) {
      return 'Seu usuário esta inativo. Procure a administração do EGap.';
    }

    if (err.status === 401) {
      return 'Login ou senha incorretos.';
    }

    if (err.status === 422) {
      return 'Preencha login e senha para entrar.';
    }

    if (message.includes('url da api')) {
      return 'A URL da API do EGap nao foi configurada.';
    }
  }

  return 'Nao foi possivel conectar ao EGap. Verifique sua rede e tente novamente.';
}
