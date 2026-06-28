import type { LogisticsUserClaims } from '../api/types';

export function driverDisplayName(user: LogisticsUserClaims | null | undefined): string {
  const name = user?.name?.trim();
  if (name) return name;
  if (user?.role) return user.role;
  return 'Driver';
}
