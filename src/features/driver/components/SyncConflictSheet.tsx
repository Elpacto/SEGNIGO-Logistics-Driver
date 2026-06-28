import { useDriverSync } from '../context/DriverSyncContext';

export function SyncConflictSheet() {
  const { conflicts, dismissConflict } = useDriverSync();
  if (conflicts.length === 0) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg rounded-t-2xl border bg-background p-4 shadow-xl"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' }}
      role="alertdialog"
      aria-labelledby="sync-conflict-title"
    >
      <h2 id="sync-conflict-title" className="text-foreground text-base font-semibold">
        Sync conflict
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        {conflicts.length} action{conflicts.length > 1 ? 's' : ''} could not sync. Review on the
        stop and retry.
      </p>
      <ul className="mt-3 max-h-40 space-y-2 overflow-y-auto">
        {conflicts.map((c) => (
          <li key={c.id} className="bg-muted rounded-md px-3 py-2 text-xs">
            <span className="font-semibold">{c.type}</span> — {c.parcelId.slice(0, 8)}…
            {c.lastError ? `: ${c.lastError}` : ''}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="bg-primary text-primary-foreground mt-4 w-full rounded-md py-3 text-sm font-semibold"
        onClick={() => conflicts.forEach((c) => dismissConflict(c.id))}
      >
        Dismiss
      </button>
    </div>
  );
}
