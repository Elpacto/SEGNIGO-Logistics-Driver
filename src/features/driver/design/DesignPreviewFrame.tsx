import type { ReactNode } from 'react';

import { DriverSyncProvider } from '../context/DriverSyncContext';

export function DesignPreviewFrame({ children }: { children: ReactNode }) {
  return (
    <div className="bg-muted/40 flex min-h-screen items-center justify-center p-4">
      <div className="bg-background h-[844px] w-full max-w-[390px] overflow-hidden rounded-[44px] shadow-2xl">
        <DriverSyncProvider>{children}</DriverSyncProvider>
      </div>
    </div>
  );
}
