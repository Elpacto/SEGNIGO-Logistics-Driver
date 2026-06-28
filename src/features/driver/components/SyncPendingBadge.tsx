import { RefreshCw } from 'lucide-react';

import { cn } from '@/lib/utils';

import { useDriverSync } from '../context/DriverSyncContext';

export function SyncPendingBadge({ className }: { className?: string }) {
  const { pendingCount, isOnline, flushQueue } = useDriverSync();

  if (pendingCount === 0) return null;

  return (
    <button
      type="button"
      onClick={() => void flushQueue()}
      className={cn(
        'bg-status-warning/15 text-status-warning inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
        className,
      )}
      aria-label={`${pendingCount} actions pending sync`}
    >
      <RefreshCw className={cn('size-3', isOnline && 'animate-spin')} aria-hidden />
      <span className="tabular-nums">{pendingCount}</span>
    </button>
  );
}
