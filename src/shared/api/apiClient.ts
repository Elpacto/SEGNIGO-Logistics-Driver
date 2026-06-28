/**
 * TODO (Phase 5 rewire) — STUB, not wired.
 *
 * In the Hub this is the shared axios client with auth/tenant interceptors. In the
 * standalone driver app, `backgroundSync` and `pushNotifications` must use the
 * driver's own client (`@/features/driver/api/driverClient`, targeting `/api/v10`)
 * instead. Until that rewire lands, these exports throw loudly so offline-sync /
 * push cannot silently misbehave. See EXTRACTION-RECIPE.md.
 */

const NOT_WIRED =
  'segnigo-driver: @/shared/api is a stub — rewire backgroundSync/pushNotifications to driverClient (/api/v10). See EXTRACTION-RECIPE.md';

/**
 * Minimal shape the two services consume. Mirrors axios: `post<T>` resolves to an
 * `{ data: T }` response (callers read `response.data`); the callable form is used
 * with a raw config object.
 */
export interface DriverApiClientStub {
  post<T = unknown>(url: string, body?: unknown, config?: unknown): Promise<{ data: T }>;
  <T = unknown>(config: unknown): Promise<{ data: T }>;
}

export const apiClient: DriverApiClientStub = Object.assign(
  <T = unknown>(_config: unknown): Promise<{ data: T }> => {
    throw new Error(NOT_WIRED);
  },
  {
    post<T = unknown>(_url: string, _body?: unknown, _config?: unknown): Promise<{ data: T }> {
      throw new Error(NOT_WIRED);
    },
  },
) as DriverApiClientStub;

/** Hub tenant-URL builder — the driver does NOT use tenant URLs; flagged for rewire. */
export function tenantApiUrl(_slug: string, _path: string): string {
  throw new Error(NOT_WIRED);
}
