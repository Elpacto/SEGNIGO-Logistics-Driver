import { useState } from 'react';

import { generateIdempotencyKey } from '../api/driverClient';
import { useFailDelivery, useParcelDetail } from '../api/queries';
import { DELIVERY_FAIL_REASONS } from '../api/types';
import { PageLoading } from '../components/PageLoading';
import { useDriverSync } from '../context/DriverSyncContext';
import { mapDetailToView, type ParcelDetailView } from '../lib/adapters';
import { buildFailAction, enqueueDriverAction } from '../offline/driverActionQueue';

export interface FailedDeliveryProps {
  parcelId: string;
  /** Dev design previews — skip live API fetch/submit. */
  previewParcel?: ParcelDetailView;
  onCancel?: () => void;
  onComplete?: () => void;
}

export function FailedDelivery({
  parcelId,
  previewParcel,
  onCancel,
  onComplete,
}: FailedDeliveryProps) {
  const { data, isLoading } = useParcelDetail(parcelId, { enabled: !previewParcel });
  const [reasonCode, setReasonCode] = useState<string>(DELIVERY_FAIL_REASONS[0].code);
  const [error, setError] = useState<string | null>(null);
  const failDelivery = useFailDelivery();
  const { isOnline, refreshPendingCount } = useDriverSync();

  if (!previewParcel && (isLoading || !data)) return <PageLoading label="Loading…" />;
  const parcel = previewParcel ?? mapDetailToView(data!);

  const submit = async () => {
    setError(null);
    if (previewParcel) {
      onComplete?.();
      return;
    }
    const body = { reasonCode, idempotencyKey: generateIdempotencyKey() };
    try {
      if (!isOnline) {
        await enqueueDriverAction(buildFailAction(parcelId, body));
        await refreshPendingCount();
        onComplete?.();
        return;
      }
      await failDelivery.mutateAsync({ parcelId, ...body });
      onComplete?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to record delivery failure');
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header className="border-border border-b px-4 py-4">
        <h1 className="text-foreground text-base font-semibold">Failed delivery</h1>
        <p className="text-muted-foreground text-sm">{parcel.recipientName}</p>
        <p className="text-muted-foreground font-mono text-[11px]">{parcel.trackingNumber}</p>
      </header>
      <div className="flex-1 space-y-2 p-4">
        <p className="text-muted-foreground text-sm">Select a reason:</p>
        {DELIVERY_FAIL_REASONS.map((r) => (
          <label
            key={r.code}
            className="border-border flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md border px-3 py-2"
          >
            <input
              type="radio"
              name="fail-reason"
              checked={reasonCode === r.code}
              onChange={() => setReasonCode(r.code)}
            />
            <span className="text-sm">{r.label}</span>
          </label>
        ))}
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
          disabled={failDelivery.isPending}
          className="driver-cta bg-destructive text-destructive-foreground w-full rounded-md py-4 font-semibold disabled:opacity-60"
        >
          {failDelivery.isPending ? 'Saving…' : 'Confirm failed delivery'}
        </button>
        <button type="button" onClick={onCancel} className="text-muted-foreground w-full py-2 text-sm">
          Cancel
        </button>
      </div>
    </div>
  );
}

export default FailedDelivery;
