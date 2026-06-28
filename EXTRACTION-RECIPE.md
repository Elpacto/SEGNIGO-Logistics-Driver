# Driver PWA — extraction recipe (Phase 5)

Grounded in a real dependency scan of the Hub's driver code (2026-06-28).
Source = `segnigo elpacto inventory/`.

## Progress
- ✅ **Code moved** — `src/features/driver` (43 files) copied; **typecheck 0, build green**.
- ✅ **Vendored** — `lib/utils`, `lib/logger`, `components/ui/switch`, `shared/utils/error-utils`,
  `services/syncQueue` (+ deps `clsx`, `tailwind-merge`, `@radix-ui/react-switch`).
- ✅ **Copied with TODO stubs** — `services/backgroundSync` + `services/pushNotifications` use a
  `src/shared/api` stub that THROWS until rewired (so offline-sync/push can't silently misbehave).
- ✅ **Tailwind v4 + theme** — `@tailwindcss/vite` + vendored Hub `src/index.css` (satisfies the
  `@reference`/`@apply` in `design/tokens.css`). Build emits the CSS bundle.
- ✅ **React Query provider** — `QueryClientProvider` in `main.tsx`.
- ⏳ **Remaining** (needs the app running vs a live logistics API to validate):
  1. Wire `src/routes/_driver` into the router (restructure the `_driver` layout to be the app root;
     add `@tanstack/router-plugin` or code-based routing) + the driver auth context provider, and
     render the real screens from `App.tsx`.
  2. Add `vite-plugin-pwa` + manifest (offline service worker the sync queue depends on).
  3. **Rewire** the 2 stubbed services to `@/features/driver/api/driverClient` (`/api/v10`); the push
     subscribe endpoint must move from the Hub tenant URL to a logistics endpoint.

## Scope to move (53 files)
- `src/features/driver/**` — 43 files (screens, api/driverClient, context, hooks, lib, offline, components, design)
- `src/routes/_driver/**` — 10 files (TanStack Router driver routes)

The `@/` alias here already points at `./src`, so intra-driver imports (`@/features/driver/...`)
resolve unchanged after copying.

## Shared deps — VENDOR these 5 (shallow, safe to copy verbatim)
| Hub path | Lines | Note |
|---|---|---|
| `src/lib/utils.ts` | 6 | `cn()` — copy as-is |
| `src/components/ui/switch.tsx` | 27 | shadcn Switch (imports `@/lib/utils`) |
| `src/shared/utils/error-utils.ts` | 407 | `getErrorStatus` — self-contained |
| `src/lib/logger.ts` | 197 | self-contained |
| `src/services/syncQueue.ts` | 283 | self-contained |

## Shared deps — REWIRE these 2 (the only real refactor — do NOT blind-copy)
`src/services/backgroundSync.ts` and `src/services/pushNotifications.ts` both import the **Hub's
shared API client** `@/shared/api` (+ `@/shared/api/apiClient`), which drags in Hub auth/tenant
context. In the standalone driver app they must talk to the **driver's own client**
(`src/features/driver/api/driverClient.ts`, which targets `/api/v10`), not the Hub client.
- Copy both files, then replace `@/shared/api*` calls with `driverClient`.
- Keep the offline-sync SW tags (`SYNC_TAGS.DRIVER_ACTIONS`) intact.
- This is the one place to test carefully (offline queue + push), against a running logistics API.

## Toolchain to add when the code moves in
- **Tailwind** — driver screens use Tailwind classes via `cn()`. Add `tailwindcss` + config + the
  driver `design/tokens.css`.
- **TanStack Router** — wire `src/routes/_driver` (file-based: add `@tanstack/router-plugin` to
  vite.config and a generated `routeTree.gen.ts`; or port to code-based routing).
- **vite-plugin-pwa** — the app is offline-first (service worker drives `backgroundSync`). Add it
  + a manifest; mirror the Hub's `_driver` PWA behavior.
- **@tanstack/react-query** provider in `main.tsx` (driver `queries.ts` uses it).

## Verify
- `npm run typecheck && npm run build` green.
- Run against the logistics API: `npm run dev` (proxies `/api/v10` → `:3001`), log in as a driver,
  exercise pickup/deliver/offline-queue/POD.

## After cutover (in the Hub)
Delete `src/features/driver`, `src/routes/_driver`, and the `dpn`-unrelated driver bits from the
Hub Vite build. Keep the DPN site (`src/entries/dpn`) — it stays in the Hub.
