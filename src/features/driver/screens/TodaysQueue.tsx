import {
  ChevronRight,
  MapPin,
  Package,
  RefreshCw,
  Scan,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

import type { QueueParcelView } from '../lib/adapters';
import {
  DRIVER_STATUS_BAR,
  DRIVER_STATUS_LABEL,
  matchesQueueFilter,
  QUEUE_FILTERS,
  type QueueFilter,
} from '../lib/driver-status-ui';
import { formatNaira } from '../lib/format';

export interface RiderStats {
  assigned: number;
  delivered: number;
  cash: number;
}

export interface TodaysQueueProps {
  riderName?: string;
  parcels?: QueueParcelView[];
  stats?: RiderStats;
  isLoading?: boolean;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  onScan?: () => void;
  onSelectParcel?: (parcel: QueueParcelView) => void;
}

export function TodaysQueue({
  riderName = 'Driver',
  parcels = [],
  stats = { assigned: 0, delivered: 0, cash: 0 },
  isLoading = false,
  isRefreshing = false,
  onRefresh,
  onScan,
  onSelectParcel,
}: TodaysQueueProps) {
  const [isOnShift, setIsOnShift] = useState(true);
  const [activeFilter, setActiveFilter] = useState<QueueFilter>('all');

  const filtered = useMemo(
    () => parcels.filter((p) => matchesQueueFilter(p.status, activeFilter)),
    [parcels, activeFilter],
  );

  return (
    <div className="bg-background relative flex h-full min-h-[100dvh] w-full flex-col overflow-hidden">
      <header
        className="border-border flex items-center justify-between border-b px-4 py-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.75rem)' }}
      >
        <div className="flex flex-col">
          <span className="text-muted-foreground text-xs font-medium">Driver</span>
          <span className="text-foreground text-sm font-semibold">{riderName}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            className="text-muted-foreground hover:text-foreground inline-flex size-9 items-center justify-center rounded-full"
            aria-label="Refresh queue"
          >
            <RefreshCw className={cn('size-4', isRefreshing && 'animate-spin')} />
          </button>
          <span className="text-muted-foreground text-xs font-medium">
            {isOnShift ? 'On shift' : 'Off shift'}
          </span>
          <Switch checked={isOnShift} onCheckedChange={setIsOnShift} aria-label="On shift toggle" />
        </div>
      </header>

      <div className="bg-primary grid grid-cols-3 gap-3 px-4 py-3 text-primary-foreground">
        <Stat label="Assigned" value={String(stats.assigned)} />
        <Stat label="Delivered" value={String(stats.delivered)} />
        <Stat label="Cash" value={formatNaira(stats.cash)} emphasize />
      </div>

      <div
        className="border-border flex gap-2 overflow-x-auto border-b px-4 py-3 overscroll-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Queue filters"
      >
        {QUEUE_FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={activeFilter === filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={cn(
              'whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors min-h-[44px] min-w-[44px]',
              activeFilter === filter.id
                ? 'bg-foreground text-background'
                : 'bg-muted text-muted-foreground hover:bg-muted/80',
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div
        className="flex-1 space-y-3 overflow-y-auto px-4 py-3 overscroll-contain"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 6rem)' }}
      >
        {isLoading ? (
          <p className="text-muted-foreground py-8 text-center text-sm">Loading stops…</p>
        ) : filtered.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-sm">No stops in this filter.</p>
        ) : (
          filtered.map((parcel) => (
            <ParcelCard
              key={parcel.id}
              parcel={parcel}
              onSelect={() => onSelectParcel?.(parcel)}
            />
          ))
        )}
      </div>

      <button
        type="button"
        onClick={onScan}
        className="driver-fab bg-accent text-accent-foreground hover:bg-accent/90 absolute right-6 flex size-14 items-center justify-center rounded-full shadow-lg transition-transform active:scale-95"
        style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 5rem)' }}
        aria-label="Scan parcel"
      >
        <Scan className="size-6" />
      </button>
    </div>
  );
}

function Stat({ label, value, emphasize = false }: { label: string; value: string; emphasize?: boolean }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] font-medium uppercase tracking-wider opacity-80">{label}</span>
      <span
        className={cn(
          'font-bold tabular-nums leading-none mt-0.5',
          emphasize ? 'text-xl' : 'text-xl',
        )}
      >
        {value}
      </span>
    </div>
  );
}

function statusLabel(status: string): string {
  return (DRIVER_STATUS_LABEL as Record<string, string>)[status] ?? status;
}

function statusBar(status: string): string {
  return (DRIVER_STATUS_BAR as Record<string, string>)[status] ?? 'bg-status-neutral';
}

function ParcelCard({
  parcel,
  onSelect,
}: {
  parcel: QueueParcelView;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="bg-card border-border hover:border-foreground/20 w-full overflow-hidden rounded-lg border text-left transition-colors focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none"
    >
      <div className="flex">
        <div className={cn('w-1 shrink-0', statusBar(parcel.status))} />
        <div className="flex-1 p-3">
          <div className="mb-2 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-foreground text-sm font-semibold leading-tight">
                {parcel.recipientName}
              </h3>
              <span className="text-muted-foreground font-mono text-[11px]">
                {parcel.trackingNumber}
              </span>
            </div>
            {parcel.codAmount > 0 && (
              <div className="bg-status-warning/10 text-status-warning flex items-center gap-0.5 rounded px-2 py-0.5 text-xs font-semibold tabular-nums">
                {formatNaira(parcel.codAmount)}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <MapPin className="text-muted-foreground size-3.5 shrink-0" />
              <span className="text-foreground font-medium">{parcel.pickupArea}</span>
            </div>
            <div className="flex items-center gap-2 pl-5 text-xs">
              <ChevronRight className="text-muted-foreground size-3" />
              <span className="text-foreground font-medium">{parcel.dropoffArea}</span>
            </div>
          </div>

          <div className="border-border mt-2 flex items-center justify-between border-t pt-2">
            <div className="text-muted-foreground flex items-center gap-1 text-xs">
              <Package className="size-3.5" />
              <span className="tabular-nums">
                {parcel.itemCount} item{parcel.itemCount > 1 ? 's' : ''}
              </span>
            </div>
            <span className="text-muted-foreground text-[10px] font-medium uppercase tracking-wider">
              {statusLabel(parcel.status)}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

export default TodaysQueue;
