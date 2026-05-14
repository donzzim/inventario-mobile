import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { ApiError } from '@/src/core/api/api-error';
import { subscribeUnauthorized } from '@/src/core/auth/auth-events';
import {
  clearAccessToken,
  clearAuthStorage,
  getAccessToken,
  getSessionSnapshot,
  setAccessToken,
  setSessionSnapshot,
} from '@/src/core/auth/token-storage';
import { mapApiSector, mapApiUser } from '@/src/domain/patrimonio/api-mappers';
import { Sector, User } from '@/src/domain/patrimonio/types';
import { authGateway } from '@/src/features/auth/api/auth-api';

type AuthContextValue = {
  user: User | null;
  setor: Sector | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login(username: string, password: string): Promise<void>;
  logout(): Promise<void>;
  loadSession(): Promise<void>;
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

  const persistSession = useCallback(async (nextToken: string | null | undefined, nextUser: User, nextSetor: Sector) => {
    if (nextToken) {
      await setAccessToken(nextToken);
    } else {
      await clearAccessToken();
    }

    await setSessionSnapshot({
      usuario: nextUser,
      setor: nextSetor,
    });
    setToken(nextToken ?? null);
    setUser(nextUser);
    setSetor(nextSetor);
  }, []);

  const loadSession = useCallback(async () => {
    setIsLoading(true);

    try {
      const [storedToken, snapshot] = await Promise.all([getAccessToken(), getSessionSnapshot()]);

      if (!snapshot.usuario) {
        await resetLocalSession();
        return;
      }

      const restoredUser = mapApiUser(snapshot.usuario);
      const restoredSetor = mapApiSector(snapshot.setor ?? restoredUser.lotacao);

      setToken(storedToken);
      setUser(restoredUser);
      setSetor(restoredSetor);
    } finally {
      setIsLoading(false);
    }
  }, [resetLocalSession]);

  const refreshUser = useCallback(async () => {
    const storedToken = await getAccessToken();

    if (!storedToken) {
      await loadSession();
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
  }, [loadSession, persistSession, resetLocalSession]);

  const login = useCallback(
    async (username: string, password: string) => {
      const normalizedUsername = username.trim();

      if (!normalizedUsername || !password) {
        throw new Error('Informe login e senha.');
      }

      try {
        const session = await authGateway.login({
          username: normalizedUsername,
          password,
        });
        await persistSession(session.token, session.usuario, session.setor);
      } catch (err) {
        throw new Error(resolveAuthErrorMessage(err));
      }
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    try {
      await authGateway.logout();
    } finally {
      await resetLocalSession();
    }
  }, [resetLocalSession]);

  const signIn = login;
  const signOut = logout;

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const [storedToken, snapshot] = await Promise.all([getAccessToken(), getSessionSnapshot()]);

        if (!snapshot.usuario) {
          await resetLocalSession();
          return;
        }

        const restoredUser = mapApiUser(snapshot.usuario);
        const restoredSetor = mapApiSector(snapshot.setor ?? restoredUser.lotacao);

        if (!isMounted) {
          return;
        }

        setToken(storedToken);
        setUser(restoredUser);
        setSetor(restoredSetor);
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
  }, [resetLocalSession]);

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
      isAuthenticated: Boolean(user),
      login,
      logout,
      loadSession,
      signIn,
      signOut,
      refreshUser,
    }),
    [isLoading, loadSession, login, logout, refreshUser, setor, signIn, signOut, token, user]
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

    if (message.includes('url da api')) {
      return 'A URL da API do EGap nao foi configurada.';
    }

    if (err.message.trim()) {
      return err.message;
    }

    if (err.status === 422) {
      return 'Preencha login e senha para entrar.';
    }

    if (err.status === 401) {
      return 'Usuario ou senha invalidos.';
    }
  }

  return 'Nao foi possivel conectar ao EGap. Verifique sua rede e tente novamente.';
}
