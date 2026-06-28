/**
 * Driver PWA shell (Phase 0).
 *
 * Replaced in Phase 5 by the extracted `src/features/driver` screens + the
 * `src/routes/_driver` TanStack Router tree (see EXTRACTION-RECIPE.md). The `@/`
 * alias already matches the Hub so those imports move over unchanged.
 */
export function App() {
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: 24 }}>
      <h1>Segnigo Driver</h1>
      <p>Standalone PWA scaffold — talks to the logistics service at <code>/api/v10</code>.</p>
      <p>Driver screens + routes land here in Phase 5.</p>
    </main>
  );
}
