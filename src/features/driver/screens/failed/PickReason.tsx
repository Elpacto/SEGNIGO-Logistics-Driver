import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  MapPinOff,
  MoreHorizontal,
  UserX,
  XCircle,
  X,
} from 'lucide-react';
import type { ComponentType } from 'react';

export type FailureReason =
  | 'recipient_unavailable'
  | 'wrong_address'
  | 'recipient_refused'
  | 'parcel_damaged'
  | 'other';

interface ReasonOption {
  key: FailureReason;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
}

const REASONS: ReasonOption[] = [
  {
    key: 'recipient_unavailable',
    label: 'Recipient unavailable',
    description: 'No-one at the address or not answering phone',
    icon: UserX,
  },
  {
    key: 'wrong_address',
    label: 'Wrong address',
    description: 'Address does not exist or is incorrect',
    icon: MapPinOff,
  },
  {
    key: 'recipient_refused',
    label: 'Recipient refused',
    description: 'Recipient declined to accept the parcel',
    icon: XCircle,
  },
  {
    key: 'parcel_damaged',
    label: 'Parcel damaged',
    description: 'Parcel arrived damaged or compromised',
    icon: AlertTriangle,
  },
  {
    key: 'other',
    label: 'Other reason',
    description: 'You can describe what happened on the next screen',
    icon: MoreHorizontal,
  },
];

export interface PickReasonProps {
  recipientName: string;
  parcelId: string;
  onBack?: () => void;
  onCancel?: () => void;
  onPick?: (reason: FailureReason) => void;
}

export function PickReason({
  recipientName,
  parcelId,
  onBack,
  onCancel,
  onPick,
}: PickReasonProps) {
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
          1 of 3 · Reason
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
        className="flex-1 overflow-y-auto px-4 py-4"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.5rem)' }}
      >
        <div className="mb-4">
          <h1 className="text-foreground text-2xl font-bold leading-tight">
            Why did delivery fail?
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {recipientName} <span className="font-mono text-[11px]">· {parcelId}</span>
          </p>
        </div>

        <ul className="space-y-2">
          {REASONS.map(({ key, label, description, icon: Icon }) => (
            <li key={key}>
              <button
                type="button"
                onClick={() => onPick?.(key)}
                className="bg-card border-border hover:border-primary/40 hover:bg-muted/40 group flex w-full items-center gap-3 rounded-lg border p-4 text-left transition-colors"
              >
                <div className="bg-muted text-foreground flex size-10 shrink-0 items-center justify-center rounded-full">
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-foreground text-sm font-semibold">{label}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">{description}</p>
                </div>
                <ChevronRight className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default PickReason;
