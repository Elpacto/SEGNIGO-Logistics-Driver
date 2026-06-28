import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { SYNC_TAGS } from '@/services/backgroundSync';
import { syncQueue } from '@/services/syncQueue';

import {
  flushDriverActionQueue,
  getPendingDriverActionCount,
  type DriverQueuedAction,
} from '../offline/driverActionQueue';

interface DriverSyncContextValue {
  isOnline: boolean;
  pendingCount: number;
  conflicts: DriverQueuedAction[];
  refreshPendingCount: () => Promise<void>;
  flushQueue: () => Promise<void>;
  dismissConflict: (id: string) => void;
}

const DriverSyncContext = createContext<DriverSyncContextValue | null>(null);

export function DriverSyncProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [pendingCount, setPendingCount] = useState(0);
  const [conflicts, setConflicts] = useState<DriverQueuedAction[]>([]);

  const refreshPendingCount = useCallback(async () => {
    const count = await getPendingDriverActionCount();
    setPendingCount(count);
  }, []);

  const flushQueue = useCallback(async () => {
    const result = await flushDriverActionQueue();
    if (result.conflicts.length > 0) {
      setConflicts((prev) => [...prev, ...result.conflicts]);
    }
    await refreshPendingCount();
  }, [refreshPendingCount]);

  const dismissConflict = useCallback((id: string) => {
    setConflicts((prev) => prev.filter((c) => c.id !== id));
  }, []);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      void flushQueue();
    };
    const onOffline = () => setIsOnline(false);

    const onSwMessage = (event: MessageEvent<{ type?: string } | null>) => {
      if (event.data?.type === 'DRIVER_SYNC_FLUSH') {
        void flushQueue();
      }
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', onSwMessage);
    }
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- TODO(react-compiler): review when enabling Compiler
    void refreshPendingCount();
    return () => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
      }
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [flushQueue, refreshPendingCount]);

  useEffect(() => {
    if (!isOnline) return;
    const id = window.setInterval(() => {
      void flushQueue();
    }, 30_000);
    return () => window.clearInterval(id);
  }, [isOnline, flushQueue]);

  const value = useMemo(
    () => ({
      isOnline,
      pendingCount,
      conflicts,
      refreshPendingCount,
      flushQueue,
      dismissConflict,
    }),
    [isOnline, pendingCount, conflicts, refreshPendingCount, flushQueue, dismissConflict],
  );

  return <DriverSyncContext.Provider value={value}>{children}</DriverSyncContext.Provider>;
}

export function useDriverSync(): DriverSyncContextValue {
  const ctx = useContext(DriverSyncContext);
  if (!ctx) {
    throw new Error('useDriverSync must be used within DriverSyncProvider');
  }
  return ctx;
}

/** Re-export for offline module registration. */
export { SYNC_TAGS, syncQueue };
