import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';

import { generateIdempotencyKey } from '../api/driverClient';
import { useConfirmPickup, usePickupFail } from '../api/queries';
import { PICKUP_FAIL_REASONS } from '../api/types';
import { useDriverSync } from '../context/DriverSyncContext';
import {
  buildPickupAction,
  buildPickupFailAction,
  enqueueDriverAction,
} from '../offline/driverActionQueue';

export interface PickupFlowProps {
  parcelId: string;
  onCancel?: () => void;
  onComplete?: () => void;
}

export function PickupFlow({ parcelId, onCancel, onComplete }: PickupFlowProps) {
  const [mode, setMode] = useState<'confirm' | 'fail'>('confirm');
  const [reasonCode, setReasonCode] = useState<string>(PICKUP_FAIL_REASONS[0].code);
  const [error, setError] = useState<string | null>(null);
  const confirmPickup = useConfirmPickup();
  const pickupFail = usePickupFail();
  const { isOnline, refreshPendingCount } = useDriverSync();

  const handleConfirm = async () => {
    setError(null);
    try {
      if (!isOnline) {
        await enqueueDriverAction(buildPickupAction(parcelId));
        await refreshPendingCount();
        onComplete?.();
        return;
      }
      await confirmPickup.mutateAsync(parcelId);
      onComplete?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Pickup failed');
    }
  };

  const handleFail = async () => {
    setError(null);
    const body = { reasonCode, idempotencyKey: generateIdempotencyKey() };
    try {
      if (!isOnline) {
        await enqueueDriverAction(buildPickupFailAction(parcelId, body));
        await refreshPendingCount();
        onComplete?.();
        return;
      }
      await pickupFail.mutateAsync({ parcelId, ...body });
      onComplete?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not record failed pickup');
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header
        className="border-border flex items-center gap-3 border-b px-4 py-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={onCancel}
          className="hover:bg-muted inline-flex size-11 items-center justify-center rounded-full"
          aria-label="Back"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-foreground text-base font-semibold">Confirm pickup</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        {mode === 'confirm' ? (
          <>
            <p className="text-muted-foreground text-sm">
              Confirm you have collected this parcel from the customer or hub.
            </p>
            <button
              type="button"
              onClick={() => void handleConfirm()}
              disabled={confirmPickup.isPending}
              className="driver-cta bg-primary text-primary-foreground mt-auto w-full rounded-md py-4 text-base font-semibold disabled:opacity-60"
            >
              {confirmPickup.isPending ? 'Saving…' : 'Confirm pickup'}
            </button>
            <button
              type="button"
              onClick={() => setMode('fail')}
              className="text-destructive py-2 text-sm font-semibold"
            >
              Couldn&apos;t pick up
            </button>
          </>
        ) : (
          <>
            <p className="text-muted-foreground text-sm">Why couldn&apos;t you pick up?</p>
            <div className="space-y-2">
              {PICKUP_FAIL_REASONS.map((r) => (
                <label
                  key={r.code}
                  className="border-border flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md border px-3 py-2"
                >
                  <input
                    type="radio"
                    name="pickup-fail"
                    value={r.code}
                    checked={reasonCode === r.code}
                    onChange={() => setReasonCode(r.code)}
                  />
                  <span className="text-sm">{r.label}</span>
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => void handleFail()}
              disabled={pickupFail.isPending}
              className="driver-cta bg-destructive text-destructive-foreground mt-auto w-full rounded-md py-4 text-base font-semibold disabled:opacity-60"
            >
              {pickupFail.isPending ? 'Saving…' : 'Submit failed pickup'}
            </button>
          </>
        )}
        {error ? (
          <p className="text-destructive text-sm" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
