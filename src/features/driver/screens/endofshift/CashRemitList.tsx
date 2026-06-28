import { ArrowLeft, Banknote, Clock, X } from 'lucide-react';

import type { RemittedParcel } from '../EndOfShift';

export interface CashRemitListProps {
  riderName: string;
  shiftDate: string;
  totalCash: number;
  parcels: RemittedParcel[];
  onBack?: () => void;
  onCancel?: () => void;
  onConfirm?: () => void;
}

function formatNaira(amount: number) {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function CashRemitList({
  riderName,
  shiftDate,
  totalCash,
  parcels,
  onBack,
  onCancel,
  onConfirm,
}: CashRemitListProps) {
  return (
    <div className="bg-background relative flex h-full min-h-[100dvh] w-full flex-col overflow-hidden">
      <header
        className="border-border flex items-center justify-between border-b px-4 py-3"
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
        <div className="text-center">
          <p className="text-foreground text-sm font-semibold leading-tight">
            End of shift
          </p>
          <p className="text-muted-foreground text-[11px]">{shiftDate}</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="hover:bg-muted -mr-2 inline-flex size-10 items-center justify-center rounded-full"
          aria-label="Cancel"
        >
          <X className="size-5" />
        </button>
      </header>

      <div className="bg-segnigo-green px-4 py-5 text-white">
        <div className="flex items-center gap-2">
          <Banknote className="size-4 opacity-80" />
          <span className="text-[10px] font-semibold uppercase tracking-wider opacity-80">
            Cash to remit
          </span>
        </div>
        <div className="mt-1 text-5xl font-bold tabular-nums">
          {formatNaira(totalCash)}
        </div>
        <p className="mt-2 text-xs text-white/80">
          {riderName} · {parcels.length} deliveries
        </p>
      </div>

      <div
        className="flex-1 overflow-y-auto"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 6rem)' }}
      >
        <div className="px-4 pt-4 pb-2">
          <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
            Collected from
          </span>
        </div>
        <ul className="divide-border bg-card divide-y">
          {parcels.map((parcel) => (
            <li
              key={parcel.id}
              className="flex items-center justify-between px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-foreground truncate text-sm font-medium">
                  {parcel.recipientName}
                </p>
                <div className="text-muted-foreground mt-0.5 flex items-center gap-2 text-[11px]">
                  <span className="font-mono">{parcel.id}</span>
                  <span className="inline-flex items-center gap-0.5">
                    <Clock className="size-2.5" />
                    {parcel.deliveredAt}
                  </span>
                </div>
              </div>
              <span className="text-foreground tabular-nums text-sm font-semibold">
                {formatNaira(parcel.cashCollected)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div
        className="bg-background border-border absolute inset-x-0 bottom-0 border-t px-4 pt-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={onConfirm}
          className="bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80 flex h-16 w-full items-center justify-center rounded-md text-base font-semibold"
        >
          Confirm cash handed to dispatcher
        </button>
        <p className="text-muted-foreground mt-2 text-center text-[11px]">
          A receipt will be generated for the dispatcher to scan
        </p>
      </div>
    </div>
  );
}

export default CashRemitList;
