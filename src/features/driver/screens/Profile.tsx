import {
  ArrowLeft,
  Award,
  ChevronRight,
  LogOut,
  Power,
  Settings,
  ShieldCheck,
} from 'lucide-react';

import type { RiderType } from './login/IdentifyEntry';

export interface DayStats {
  delivered: number;
  failed: number;
  cash: number;
}

export interface WeekStats {
  delivered: number;
  failed: number;
  cash: number;
  onTimeRate: number;
}

export interface ProfileProps {
  riderName?: string;
  riderType?: RiderType;
  partnerName?: string;
  phone?: string;
  joinedOn?: string;
  today?: DayStats;
  week?: WeekStats;
  onBack?: () => void;
  onEndShift?: () => void;
  onLogout?: () => void;
  onOpenSettings?: () => void;
}

function formatNaira(amount: number) {
  return `₦${amount.toLocaleString('en-NG')}`;
}

const DEFAULT_TODAY: DayStats = { delivered: 4, failed: 1, cash: 247500 };
const DEFAULT_WEEK: WeekStats = {
  delivered: 36,
  failed: 4,
  cash: 1842300,
  onTimeRate: 92,
};

export function Profile({
  riderName = 'Tunde Olawale',
  riderType = 'partner',
  partnerName = 'SwiftLagos Logistics',
  phone = '+234 803 555 1234',
  joinedOn = 'Joined May 2024',
  today = DEFAULT_TODAY,
  week = DEFAULT_WEEK,
  onBack,
  onEndShift,
  onLogout,
  onOpenSettings,
}: ProfileProps) {
  const roleLabel = riderType === 'partner' ? 'Partner rider' : 'Segnigo rider';

  return (
    <div className="bg-muted/30 relative flex h-full min-h-[100dvh] w-full flex-col overflow-hidden">
      <header
        className="bg-background border-border flex items-center justify-between border-b px-4 py-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={onBack}
          className="hover:bg-muted -ml-2 inline-flex size-10 items-center justify-center rounded-full"
          aria-label="Back"
        >
          <ArrowLeft className="size-5" />
        </button>
        <span className="text-foreground text-sm font-semibold">Profile</span>
        <button
          type="button"
          onClick={onOpenSettings}
          className="hover:bg-muted -mr-2 inline-flex size-10 items-center justify-center rounded-full"
          aria-label="Settings"
        >
          <Settings className="size-5" />
        </button>
      </header>

      <div
        className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 6rem)' }}
      >
        <section className="bg-card border-border flex items-center gap-4 rounded-lg border p-4">
          <div className="bg-segnigo-green flex size-16 shrink-0 items-center justify-center rounded-full text-2xl font-bold text-white">
            {riderName[0]}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-foreground text-lg font-semibold leading-tight">
              {riderName}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="bg-segnigo-green/15 text-segnigo-green inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold">
                <ShieldCheck className="size-3" />
                {roleLabel}
              </span>
              {riderType === 'partner' && (
                <span className="bg-muted text-muted-foreground inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium">
                  {partnerName}
                </span>
              )}
            </div>
            <p className="text-muted-foreground mt-1.5 text-xs">
              {phone} · {joinedOn}
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-muted-foreground px-1 pb-2 text-[10px] font-semibold uppercase tracking-wider">
            Today
          </h2>
          <div className="grid grid-cols-3 gap-2">
            <StatTile label="Delivered" value={String(today.delivered)} />
            <StatTile label="Failed" value={String(today.failed)} tone="warning" />
            <StatTile label="Cash" value={formatNaira(today.cash)} compact />
          </div>
        </section>

        <section>
          <h2 className="text-muted-foreground px-1 pb-2 text-[10px] font-semibold uppercase tracking-wider">
            This week
          </h2>
          <div className="bg-card border-border space-y-3 rounded-lg border p-4">
            <Row label="Delivered" value={`${week.delivered} parcels`} />
            <Row label="Failed" value={`${week.failed} parcels`} />
            <Row label="Cash collected" value={formatNaira(week.cash)} />
            <Row label="On-time rate" value={`${week.onTimeRate}%`} highlight />
          </div>
        </section>

        <section>
          <button
            type="button"
            onClick={onOpenSettings}
            className="bg-card border-border hover:bg-muted/40 flex w-full items-center gap-3 rounded-lg border p-4 text-left"
          >
            <Award className="text-muted-foreground size-5" />
            <span className="text-foreground flex-1 text-sm font-semibold">
              Performance & badges
            </span>
            <ChevronRight className="text-muted-foreground size-4" />
          </button>
        </section>
      </div>

      <div
        className="bg-background border-border absolute inset-x-0 bottom-0 grid grid-cols-2 gap-2 border-t px-4 pt-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={onLogout}
          className="text-muted-foreground hover:bg-muted flex h-14 items-center justify-center gap-1.5 rounded-md text-sm font-semibold"
        >
          <LogOut className="size-4" />
          Log out
        </button>
        <button
          type="button"
          onClick={onEndShift}
          className="border-status-negative text-status-negative hover:bg-status-negative/10 active:bg-status-negative/15 flex h-14 items-center justify-center gap-2 rounded-md border-2 text-sm font-semibold"
        >
          <Power className="size-4" />
          End shift
        </button>
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  tone = 'default',
  compact = false,
}: {
  label: string;
  value: string;
  tone?: 'default' | 'warning';
  compact?: boolean;
}) {
  return (
    <div className="bg-card border-border rounded-lg border p-3">
      <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
        {label}
      </span>
      <div
        className={
          (compact ? 'text-base' : 'text-2xl') +
          ' mt-1 font-bold tabular-nums leading-tight ' +
          (tone === 'warning' ? 'text-status-warning' : 'text-foreground')
        }
      >
        {value}
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-muted-foreground text-sm">{label}</span>
      <span
        className={
          'tabular-nums text-sm font-semibold ' +
          (highlight ? 'text-segnigo-green' : 'text-foreground')
        }
      >
        {value}
      </span>
    </div>
  );
}

export default Profile;
