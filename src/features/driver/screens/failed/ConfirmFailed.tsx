import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Mic,
  Package,
  X,
} from 'lucide-react';

import type { FailureReason } from './PickReason';

const REASON_LABEL: Record<FailureReason, string> = {
  recipient_unavailable: 'Recipient unavailable',
  wrong_address: 'Wrong address',
  recipient_refused: 'Recipient refused',
  parcel_damaged: 'Parcel damaged',
  other: 'Other reason',
};

export interface ConfirmFailedProps {
  recipientName: string;
  parcelId: string;
  codAmount: number;
  reason: FailureReason;
  hasPhoto: boolean;
  hasVoiceNote: boolean;
  onBack?: () => void;
  onCancel?: () => void;
  onConfirm?: () => void;
}

function formatNaira(amount: number) {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function ConfirmFailed({
  recipientName,
  parcelId,
  codAmount,
  reason,
  hasPhoto,
  hasVoiceNote,
  onBack,
  onCancel,
  onConfirm,
}: ConfirmFailedProps) {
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
        <div className="bg-muted text-foreground rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          3 of 3 · Confirm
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

      <div
        className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 6rem)' }}
      >
        <section className="bg-status-negative/10 border-status-negative/30 rounded-lg border p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-status-negative size-5 shrink-0 mt-0.5" />
            <div className="text-foreground text-sm">
              <p className="font-semibold">Mark this delivery as failed?</p>
              <p className="text-muted-foreground mt-1 text-xs">
                The parcel will be flagged for return to sender. {formatNaira(codAmount)}{' '}
                COD will <span className="font-semibold">not</span> be charged. Dispatch
                gets notified instantly.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-card border-border rounded-lg border p-4">
          <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
            Parcel
          </span>
          <div className="mt-1 flex items-center gap-3">
            <Package className="text-muted-foreground size-5" />
            <div>
              <p className="text-foreground text-sm font-semibold">{recipientName}</p>
              <p className="text-muted-foreground font-mono text-[11px]">{parcelId}</p>
            </div>
          </div>
        </section>

        <section className="bg-card border-border rounded-lg border p-4">
          <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
            Reason
          </span>
          <p className="text-foreground mt-1 text-base font-semibold">
            {REASON_LABEL[reason]}
          </p>
        </section>

        <section className="bg-card border-border rounded-lg border p-4">
          <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
            Evidence
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            <EvidenceChip icon={Camera} label="Photo" present={hasPhoto} />
            <EvidenceChip icon={Mic} label="Voice note" present={hasVoiceNote} />
          </div>
          {!hasPhoto && !hasVoiceNote && (
            <p className="text-muted-foreground mt-2 text-xs">
              No evidence attached. Dispatcher review will rely on reason only.
            </p>
          )}
        </section>
      </div>

      <div
        className="bg-background border-border absolute inset-x-0 bottom-0 border-t px-4 pt-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={onConfirm}
          className="bg-status-negative text-status-negative-foreground hover:bg-status-negative/90 active:bg-status-negative/80 flex h-16 w-full items-center justify-center rounded-md text-base font-semibold"
        >
          Confirm failed delivery
        </button>
      </div>
    </div>
  );
}

function EvidenceChip({
  icon: Icon,
  label,
  present,
}: {
  icon: typeof Camera;
  label: string;
  present: boolean;
}) {
  return (
    <span
      className={
        present
          ? 'bg-status-positive/15 text-status-positive inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium'
          : 'bg-muted text-muted-foreground inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium line-through'
      }
    >
      <Icon className="size-3.5" />
      {label}
    </span>
  );
}

export default ConfirmFailed;
