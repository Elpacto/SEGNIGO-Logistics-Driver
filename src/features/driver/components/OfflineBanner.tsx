import { WifiOff } from 'lucide-react';

import { useDriverSync } from '../context/DriverSyncContext';

export function OfflineBanner() {
  const { isOnline, pendingCount } = useDriverSync();

  if (isOnline && pendingCount === 0) return null;

  return (
    <div
      className="bg-status-warning/15 text-status-warning border-status-warning/30 flex items-center justify-center gap-2 border-b px-4 py-2 text-xs font-medium"
      role="status"
      aria-live="polite"
    >
      {!isOnline && (
        <>
          <WifiOff className="size-3.5 shrink-0" aria-hidden />
          <span>Offline — actions will sync when connected</span>
        </>
      )}
      {isOnline && pendingCount > 0 && (
        <span>
          Syncing {pendingCount} pending action{pendingCount === 1 ? '' : 's'}…
        </span>
      )}
      {!isOnline && pendingCount > 0 && (
        <span className="tabular-nums">({pendingCount} queued)</span>
      )}
    </div>
  );
}
