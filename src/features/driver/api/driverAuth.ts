import axios from 'axios';

import type { LogisticsLoginResult } from './types';

const logisticsPublic = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export async function requestDriverOtp(email: string): Promise<void> {
  await logisticsPublic.post('/logistics/auth/otp/request', { email: email.trim().toLowerCase() });
}

export async function verifyDriverOtp(email: string, code: string): Promise<LogisticsLoginResult> {
  const { data } = await logisticsPublic.post<LogisticsLoginResult>('/logistics/auth/otp/verify', {
    email: email.trim().toLowerCase(),
    code,
  });
  return data;
}

export async function loginDriverPassword(
  email: string,
  password: string,
): Promise<LogisticsLoginResult> {
  const { data } = await logisticsPublic.post<LogisticsLoginResult>('/v10/auth/login', {
    email: email.trim().toLowerCase(),
    password,
  });
  return data;
}

export async function logoutOtherDriverDevices(token: string): Promise<void> {
  await axios.post(
    '/api/logistics/account/logout-others',
    {},
    { headers: { Authorization: `Bearer ${token}` } },
  );
}
