import {
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { getCurrentUser, login as loginRequest, logout as logoutRequest, register as registerRequest } from '../../entities/auth/auth-api';
import { clearAuthTokens, getAuthTokens, setAuthTokens, subscribeToAuth } from '../../entities/auth/auth-storage';
import type { User } from '../../entities/auth/auth-types';
import { setUnauthorizedHandler } from '../../shared/api/http';
import { AuthContext, type AuthContextValue } from './auth-context';

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAuth((tokens) => {
      if (!tokens) {
        setUser(null);
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    let isActive = true;

    async function bootstrap(): Promise<void> {
      const tokens = getAuthTokens();

      if (!tokens) {
        if (isActive) {
          setIsInitializing(false);
        }
        return;
      }

      try {
        const currentUser = await getCurrentUser();

        if (isActive) {
          setUser(currentUser);
        }
      } catch {
        clearAuthTokens();
      } finally {
        if (isActive) {
          setIsInitializing(false);
        }
      }
    }

    void bootstrap();

    return () => {
      isActive = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login: async (credentials) => {
        const session = await loginRequest(credentials);

        setAuthTokens({
          accessToken: session.accessToken,
          refreshToken: session.refreshToken,
        });
        setUser(session.user);
      },
      register: async (credentials) => {
        const session = await registerRequest(credentials);

        setAuthTokens({
          accessToken: session.accessToken,
          refreshToken: session.refreshToken,
        });
        setUser(session.user);
      },
      logout: async () => {
        try {
          if (getAuthTokens()) {
            await logoutRequest();
          }
        } finally {
          clearAuthTokens();
          setUser(null);
        }
      },
    }),
    [isInitializing, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
