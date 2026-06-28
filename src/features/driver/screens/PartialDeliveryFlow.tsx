import { useState } from 'react';

import { generateIdempotencyKey } from '../api/driverClient';
import { usePartialDeliver } from '../api/queries';
import { useDriverSync } from '../context/DriverSyncContext';
import { formatNaira } from '../lib/format';
import { buildPartialDeliverAction, enqueueDriverAction } from '../offline/driverActionQueue';

export interface PartialDeliveryFlowProps {
  parcelId: string;
  recipientName: string;
  codAmount: number;
  currency?: string;
  items: Array<{ id: string; name: string; quantity: number; unitPrice: number }>;
  onCancel?: () => void;
  onComplete?: () => void;
}

export function PartialDeliveryFlow({
  parcelId,
  recipientName,
  codAmount,
  currency = 'NGN',
  items,
  onCancel,
  onComplete,
}: PartialDeliveryFlowProps) {
  const [deliveredQty, setDeliveredQty] = useState<Record<string, number>>(() =>
    Object.fromEntries(items.map((i) => [i.id, i.quantity])),
  );
  const [cashCollected, setCashCollected] = useState(codAmount);
  const [error, setError] = useState<string | null>(null);
  const partialDeliver = usePartialDeliver();
  const { isOnline, refreshPendingCount } = useDriverSync();

  const submit = async () => {
    setError(null);
    const payload = {
      items: items.map((i) => ({
        itemId: i.id,
        quantityDelivered: deliveredQty[i.id] ?? 0,
      })),
      cashCollected,
      idempotencyKey: generateIdempotencyKey(),
    };
    try {
      if (!isOnline) {
        await enqueueDriverAction(buildPartialDeliverAction(parcelId, payload));
        await refreshPendingCount();
        onComplete?.();
        return;
      }
      await partialDeliver.mutateAsync({ parcelId, ...payload });
      onComplete?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Partial delivery failed');
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header className="border-border border-b px-4 py-4">
        <h1 className="text-foreground text-base font-semibold">Partial delivery</h1>
        <p className="text-muted-foreground text-sm">{recipientName}</p>
      </header>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {items.map((item) => (
          <div key={item.id} className="border-border rounded-lg border p-3">
            <p className="text-foreground text-sm font-medium">{item.name}</p>
            <p className="text-muted-foreground text-xs">Max qty: {item.quantity}</p>
            <input
              type="number"
              min={0}
              max={item.quantity}
              value={deliveredQty[item.id] ?? 0}
              onChange={(e) =>
                setDeliveredQty((prev) => ({
                  ...prev,
                  [item.id]: Math.min(item.quantity, Math.max(0, Number(e.target.value))),
                }))
              }
              className="border-border mt-2 w-full rounded-md border px-3 py-2 tabular-nums"
              inputMode="numeric"
            />
          </div>
        ))}
        <label className="block">
          <span className="text-muted-foreground text-xs font-medium uppercase">Cash collected</span>
          <input
            type="number"
            value={cashCollected}
            onChange={(e) => setCashCollected(Number(e.target.value))}
            className="border-border mt-2 w-full rounded-md border px-3 py-3 text-lg font-semibold tabular-nums"
            inputMode="decimal"
          />
          <p className="text-muted-foreground mt-1 text-xs">
            Expected up to {formatNaira(codAmount, currency)}
          </p>
        </label>
        {error ? (
          <p className="text-destructive text-sm" role="alert">
            {error}
          </p>
        ) : null}
      </div>
      <div className="border-border space-y-2 border-t p-4">
        <button
          type="button"
          onClick={() => void submit()}
          disabled={partialDeliver.isPending}
          className="driver-cta bg-primary text-primary-foreground w-full rounded-md py-4 font-semibold disabled:opacity-60"
        >
          {partialDeliver.isPending ? 'Saving…' : 'Confirm partial delivery'}
        </button>
        <button type="button" onClick={onCancel} className="text-muted-foreground w-full py-2 text-sm">
          Cancel
        </button>
      </div>
    </div>
  );
}
