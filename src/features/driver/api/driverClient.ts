import axios, { type AxiosInstance } from 'axios';

import { getErrorStatus } from '@/shared/utils/error-utils';

const DRIVER_TOKEN_KEY = 'driver_logistics_token';
const DRIVER_USER_KEY = 'driver_logistics_user';

export function getDriverToken(): string | null {
  try {
    return sessionStorage.getItem(DRIVER_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setDriverSession(token: string, userJson: string): void {
  sessionStorage.setItem(DRIVER_TOKEN_KEY, token);
  sessionStorage.setItem(DRIVER_USER_KEY, userJson);
}

export function clearDriverSession(): void {
  sessionStorage.removeItem(DRIVER_TOKEN_KEY);
  sessionStorage.removeItem(DRIVER_USER_KEY);
}

export function getDriverUserJson(): string | null {
  try {
    return sessionStorage.getItem(DRIVER_USER_KEY);
  } catch {
    return null;
  }
}

/** Axios client for `/api/v10/*` — separate from merchant tenant-scoped apiClient. */
export const driverClient: AxiosInstance = axios.create({
  baseURL: '/api',
  withCredentials: false,
  headers: { 'Content-Type': 'application/json' },
});

driverClient.interceptors.request.use((config) => {
  const token = getDriverToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

driverClient.interceptors.response.use(
  (res) => res,
  (error: unknown) => {
    if (getErrorStatus(error) === 401) {
      clearDriverSession();
    }
    return Promise.reject(error);
  },
);

export function idempotencyHeaders(key: string): Record<string, string> {
  return { 'Idempotency-Key': key };
}

export function generateIdempotencyKey(): string {
  return crypto.randomUUID();
}
