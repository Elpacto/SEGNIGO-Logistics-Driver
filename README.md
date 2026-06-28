# SEGNIGO LOGISTICS DRIVER — standalone Driver / Rider PWA

Standalone home of the **Driver/Rider PWA**, extracted from the Hub frontend.
It is a **client of the SEGNIGO LOGISTICS service** (`/api/v10`) — it has **no
database of its own**; it reads/writes the `logistics` database via that service.

> **Arrangement (decided by owner, 2026-06-28):** own top-level project under
> `MY APPLICATIONS/`, separate from the Hub. Auth = separate logistics JWT (epoch
> revocation), shared Redis. Offline-first PWA behavior is preserved.

## Authoritative plan
`../../segnigo elpacto inventory/docs/migration/logistics-platform-extraction-plan.md`

## Status — Phase 0 (buildable shell)
Standalone Vite + React 19 app — **builds + typechecks clean** (`npm install && npm run build`).
The `@/` alias already mirrors the Hub. The actual driver code moves in at **Phase 5** per
[`EXTRACTION-RECIPE.md`](./EXTRACTION-RECIPE.md):
- `src/features/driver/*` (screens, offline queue, sync) + `src/routes/_driver/*` (routes)
- 5 shallow shared deps to vendor; 2 offline-sync services to rewire to the driver's own client
- add Tailwind + TanStack Router wiring + vite-plugin-pwa; own Cloudflare Pages deploy.
