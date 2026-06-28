import { ArrowLeft, Pencil, X } from 'lucide-react';
import { useState } from 'react';

import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

import { formatNaira } from '../../lib/format';

export interface ConfirmCashProps {
  recipientName: string;
  codAmount: number;
  currency?: string;
  photoPreviewUri?: string;
  onBack?: () => void;
  onCancel?: () => void;
  onConfirm?: (payload: {
    recipientName: string;
    cashCollected: number;
    isPartial: boolean;
  }) => void;
}

function formatMoney(amount: number, currency = 'NGN') {
  return formatNaira(amount, currency);
}

export function ConfirmCash({
  recipientName: initialName,
  codAmount,
  currency = 'NGN',
  onBack,
  onCancel,
  onConfirm,
}: ConfirmCashProps) {
  const [name, setName] = useState(initialName);
  const [editingName, setEditingName] = useState(false);
  const [cash, setCash] = useState(codAmount);
  const [editingCash, setEditingCash] = useState(false);
  const [isPartial, setIsPartial] = useState(false);

  const shortage = codAmount - cash;
  const showShortage = isPartial && shortage > 0;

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
          2 of 3 · Cash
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
        className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 6rem)' }}
      >
        <section className="bg-card border-border rounded-lg border p-3">
          <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
            Proof photo
          </span>
          <div className="mt-2 flex items-center gap-3">
            <div className="size-16 shrink-0 rounded-md bg-gradient-to-br from-neutral-300 via-neutral-200 to-neutral-300" />
            <div className="text-xs">
              <p className="text-foreground font-medium">Captured at delivery</p>
              <p className="text-muted-foreground mt-0.5">Tap to retake</p>
            </div>
          </div>
        </section>

        <section className="bg-card border-border rounded-lg border p-4">
          <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
            Confirm recipient
          </span>
          <div className="mt-1 flex items-center justify-between gap-3">
            {editingName ? (
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setEditingName(false)}
                className="text-foreground border-border focus:border-primary w-full border-b bg-transparent pb-1 text-lg font-semibold outline-none"
              />
            ) : (
              <h2 className="text-foreground text-lg font-semibold">{name}</h2>
            )}
            <button
              type="button"
              onClick={() => setEditingName((prev) => !prev)}
              className="text-muted-foreground hover:text-foreground inline-flex size-9 shrink-0 items-center justify-center rounded-full"
              aria-label="Edit recipient name"
            >
              <Pencil className="size-4" />
            </button>
          </div>
          <p className="text-muted-foreground mt-1 text-xs">
            Tap to correct if different from receipt
          </p>
        </section>

        <section className="bg-card border-border rounded-lg border p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
              Cash collected
            </span>
            <span className="text-muted-foreground text-[11px] tabular-nums">
              Order COD: {formatMoney(codAmount, currency)}
            </span>
          </div>
          {editingCash ? (
            <input
              autoFocus
              type="number"
              inputMode="numeric"
              value={cash}
              onChange={(e) => setCash(Number(e.target.value) || 0)}
              onBlur={() => setEditingCash(false)}
              className="text-foreground border-border focus:border-primary mt-1 w-full border-b bg-transparent pb-1 text-4xl font-bold tabular-nums outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditingCash(true)}
              className="mt-1 inline-flex items-center gap-2 text-left"
            >
              <span className="text-foreground text-4xl font-bold tabular-nums">
                {formatMoney(cash, currency)}
              </span>
              <Pencil className="text-muted-foreground size-4" />
            </button>
          )}
          {showShortage && (
            <p className="text-status-negative mt-2 text-xs font-medium">
              Short by {formatMoney(shortage, currency)} — will be flagged for reconciliation
            </p>
          )}
        </section>

        <section className="bg-card border-border flex items-center justify-between rounded-lg border p-4">
          <div className="pr-3">
            <div className="flex items-center gap-2">
              <span className="text-foreground text-sm font-semibold">
                Partial delivery
              </span>
              <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                M2
              </span>
            </div>
            <p className="text-muted-foreground mt-0.5 text-xs">
              Only some items delivered — backend wiring lands in M2
            </p>
          </div>
          <Switch checked={isPartial} onCheckedChange={setIsPartial} disabled />
        </section>
      </div>

      <div
        className="bg-background border-border absolute inset-x-0 bottom-0 border-t px-4 pt-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={() =>
            onConfirm?.({ recipientName: name, cashCollected: cash, isPartial })
          }
          className={cn(
            'bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80 flex h-16 w-full items-center justify-center rounded-md text-base font-semibold',
          )}
        >
          Confirm delivery
        </button>
      </div>
    </div>
  );
}

export default ConfirmCash;
