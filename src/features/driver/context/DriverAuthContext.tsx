import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { loginDriverPassword, requestDriverOtp, verifyDriverOtp } from '../api/driverAuth';
import {
  clearDriverSession,
  getDriverToken,
  getDriverUserJson,
  setDriverSession,
} from '../api/driverClient';
import type { LogisticsUserClaims } from '../api/types';

interface DriverAuthContextValue {
  user: LogisticsUserClaims | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithOtp: (email: string, code: string) => Promise<void>;
  requestOtp: (email: string) => Promise<void>;
  loginWithPassword: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const DriverAuthContext = createContext<DriverAuthContextValue | null>(null);

function parseStoredUser(): LogisticsUserClaims | null {
  const raw = getDriverUserJson();
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LogisticsUserClaims;
  } catch {
    return null;
  }
}

function assertDeliveryUser(user: LogisticsUserClaims): void {
  if (user.type !== 'delivery') {
    throw new Error('This account is not a delivery driver account.');
  }
}

export function DriverAuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getDriverToken());
  const [user, setUser] = useState<LogisticsUserClaims | null>(() => parseStoredUser());
  const [isLoading] = useState(false);

  const persistSession = useCallback((result: { token: string; user: LogisticsUserClaims }) => {
    assertDeliveryUser(result.user);
    setDriverSession(result.token, JSON.stringify(result.user));
    setToken(result.token);
    setUser(result.user);
  }, []);

  const requestOtp = useCallback(async (email: string) => {
    await requestDriverOtp(email);
  }, []);

  const loginWithOtp = useCallback(
    async (email: string, code: string) => {
      const result = await verifyDriverOtp(email, code);
      persistSession(result);
    },
    [persistSession],
  );

  const loginWithPassword = useCallback(
    async (email: string, password: string) => {
      const result = await loginDriverPassword(email, password);
      persistSession(result);
    },
    [persistSession],
  );

  const logout = useCallback(() => {
    clearDriverSession();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user?.type === 'delivery'),
      isLoading,
      loginWithOtp,
      requestOtp,
      loginWithPassword,
      logout,
    }),
    [user, token, isLoading, loginWithOtp, requestOtp, loginWithPassword, logout],
  );

  return <DriverAuthContext.Provider value={value}>{children}</DriverAuthContext.Provider>;
}

export function useDriverAuth(): DriverAuthContextValue {
  const ctx = useContext(DriverAuthContext);
  if (!ctx) {
    throw new Error('useDriverAuth must be used within DriverAuthProvider');
  }
  return ctx;
}

export function getDriverTokenOrNull(): string | null {
  return getDriverToken();
}
