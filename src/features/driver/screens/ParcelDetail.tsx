import {
  ArrowLeft,
  ChevronDown,
  Flag,
  Navigation,
  Package,
  Phone,
} from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

import type { ParcelDetailView } from '../lib/adapters';
import {
  DRIVER_STATUS_BAR,
  DRIVER_STATUS_LABEL,
} from '../lib/driver-status-ui';
import { formatNaira } from '../lib/format';

function statusLabel(status: string): string {
  return (DRIVER_STATUS_LABEL as Record<string, string>)[status] ?? status;
}

function statusBar(status: string): string {
  return (DRIVER_STATUS_BAR as Record<string, string>)[status] ?? 'bg-status-neutral';
}

export interface ParcelDetailProps {
  parcel: ParcelDetailView;
  primaryActionLabel?: string | null;
  onBack?: () => void;
  onCall?: (phone: string) => void;
  onNavigate?: (address: string) => void;
  onPrimaryAction?: () => void;
  onReportProblem?: () => void;
  onPartialDelivery?: () => void;
}

export function ParcelDetail({
  parcel,
  primaryActionLabel,
  onBack,
  onCall,
  onNavigate,
  onPrimaryAction,
  onReportProblem,
  onPartialDelivery,
}: ParcelDetailProps) {
  const [itemsExpanded, setItemsExpanded] = useState(true);

  return (
    <div className="bg-background flex h-full min-h-[100dvh] flex-col">
      <header
        className="border-border flex items-center gap-3 border-b px-4 py-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={onBack}
          className="hover:bg-muted -ml-1 inline-flex size-11 items-center justify-center rounded-full"
          aria-label="Back to queue"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="flex-1">
          <p className="text-muted-foreground font-mono text-[11px]">{parcel.trackingNumber}</p>
          <h1 className="text-foreground text-base font-semibold">{parcel.recipientName}</h1>
        </div>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
            'bg-muted text-muted-foreground',
          )}
        >
          {statusLabel(parcel.status)}
        </span>
      </header>

      <div className={cn('h-1 w-full shrink-0', statusBar(parcel.status))} />

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 overscroll-contain">
        <section className="bg-card border-border rounded-lg border p-4">
          <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
            Delivery address
          </p>
          <p className="text-foreground mt-1 text-sm leading-relaxed">{parcel.address || '—'}</p>
          <div className="mt-3 flex gap-2">
            {parcel.recipientPhone ? (
              <button
                type="button"
                onClick={() => onCall?.(parcel.recipientPhone)}
                className="driver-cta bg-primary/10 text-primary inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md text-sm font-semibold"
              >
                <Phone className="size-4" />
                Call customer
              </button>
            ) : null}
            {parcel.address ? (
              <button
                type="button"
                onClick={() => onNavigate?.(parcel.address)}
                className="driver-cta bg-muted text-foreground inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md text-sm font-semibold"
              >
                <Navigation className="size-4" />
                Open maps
              </button>
            ) : null}
          </div>
        </section>

        {parcel.codAmount > 0 && (
          <section className="bg-status-warning/10 border-status-warning/20 rounded-lg border p-4">
            <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
              COD to collect
            </p>
            <p className="text-status-warning mt-1 text-2xl font-bold tabular-nums">
              {formatNaira(parcel.codAmount, parcel.currency)}
            </p>
          </section>
        )}

        {parcel.note ? (
          <section className="bg-card border-border rounded-lg border p-4">
            <div className="flex items-start gap-2">
              <Flag className="text-status-warning mt-0.5 size-4 shrink-0" />
              <p className="text-foreground text-sm">{parcel.note}</p>
            </div>
          </section>
        ) : null}

        <section className="bg-card border-border overflow-hidden rounded-lg border">
          <button
            type="button"
            className="flex w-full items-center justify-between px-4 py-3 text-left"
            onClick={() => setItemsExpanded((v) => !v)}
            aria-expanded={itemsExpanded}
          >
            <span className="text-foreground flex items-center gap-2 text-sm font-semibold">
              <Package className="size-4" />
              Items ({parcel.items.length})
            </span>
            <ChevronDown
              className={cn('size-4 transition-transform', itemsExpanded && 'rotate-180')}
            />
          </button>
          {itemsExpanded && (
            <ul className="border-border divide-border divide-y border-t">
              {parcel.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="text-foreground">{item.name}</span>
                  <span className="text-muted-foreground tabular-nums">
                    ×{item.quantity}
                    {item.unitPrice > 0 && (
                      <span className="ml-2">{formatNaira(item.unitPrice, parcel.currency)}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div
        className="border-border bg-background space-y-2 border-t px-4 pt-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 5rem)' }}
      >
        {primaryActionLabel && onPrimaryAction ? (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="driver-cta bg-primary text-primary-foreground hover:bg-primary/90 w-full rounded-md py-4 text-base font-semibold"
          >
            {primaryActionLabel}
          </button>
        ) : null}
        {onPartialDelivery ? (
          <button
            type="button"
            onClick={onPartialDelivery}
            className="text-primary w-full py-2 text-sm font-semibold"
          >
            Partial delivery
          </button>
        ) : null}
        {onReportProblem ? (
          <button
            type="button"
            onClick={onReportProblem}
            className="text-destructive w-full py-2 text-sm font-semibold"
          >
            Report problem
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default ParcelDetail;
