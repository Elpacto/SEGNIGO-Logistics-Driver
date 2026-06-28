import { Link, useRouterState } from '@tanstack/react-router';
import { ListOrdered, ScanLine, User } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { OfflineBanner } from './OfflineBanner';
import { SyncPendingBadge } from './SyncPendingBadge';
import '../design/tokens.css';

interface DriverAppLayoutProps {
  children: ReactNode;
  /** Hide bottom nav on full-screen flows (deliver, login). */
  hideNav?: boolean;
}

const NAV_ITEMS = [
  { to: '/driver', label: 'Queue', icon: ListOrdered, exact: true },
  { to: '/driver/scan', label: 'Scan', icon: ScanLine, exact: false },
  { to: '/driver/profile', label: 'Profile', icon: User, exact: false },
] as const;

export function DriverAppLayout({ children, hideNav = false }: DriverAppLayoutProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="driver-shell relative flex min-h-dvh flex-col">
      <OfflineBanner />
      {!hideNav && (
        <div className="border-border flex items-center justify-end border-b px-4 py-1">
          <SyncPendingBadge />
        </div>
      )}
      <main className="flex flex-1 flex-col overflow-hidden">{children}</main>
      {!hideNav && (
        <nav
          className="border-border bg-background fixed inset-x-0 bottom-0 z-40 border-t"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
          aria-label="Driver navigation"
        >
          <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 pt-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, exact }) => {
              const active = exact ? pathname === to : pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={cn(
                    'driver-nav-item flex-1 rounded-md py-2',
                    active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                  )}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon className="size-5" aria-hidden />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
