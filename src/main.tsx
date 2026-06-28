import React from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import './index.css';
import { App } from './App';
import { DriverAuthProvider } from '@/features/driver/context/DriverAuthContext';
import { DriverSyncProvider } from '@/features/driver/context/DriverSyncContext';

// React Query is the data layer the driver screens (features/driver/api/queries.ts) use.
const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <DriverAuthProvider>
        <DriverSyncProvider>
          <App />
        </DriverSyncProvider>
      </DriverAuthProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
