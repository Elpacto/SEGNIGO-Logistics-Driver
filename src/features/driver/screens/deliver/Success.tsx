import { Check, ChevronRight, Navigation } from 'lucide-react';
import { useEffect, useState } from 'react';

import { formatNaira } from '../../lib/format';

export interface SuccessProps {
  recipientName: string;
  cashCollected: number;
  currency?: string;
  nextPickupArea?: string;
  autoAdvanceMs?: number;
  onAutoAdvance?: () => void;
  onNext?: () => void;
}

export function Success({
  recipientName,
  cashCollected,
  currency = 'NGN',
  nextPickupArea = 'Surulere',
  autoAdvanceMs = 3000,
  onAutoAdvance,
  onNext,
}: SuccessProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!autoAdvanceMs) return;
    const tickMs = 50;
    const interval = window.setInterval(() => {
      setProgress((prev) => Math.min(100, prev + (tickMs / autoAdvanceMs) * 100));
    }, tickMs);
    const finishTimeout = window.setTimeout(() => {
      window.clearInterval(interval);
      onAutoAdvance?.();
    }, autoAdvanceMs);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(finishTimeout);
    };
  }, [autoAdvanceMs, onAutoAdvance]);

  return (
    <div className="bg-segnigo-green relative flex h-full min-h-[100dvh] w-full flex-col overflow-hidden text-white">
      <div className="h-1 bg-white/20">
        <div
          className="h-full bg-white transition-[width] duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="bg-white/15 mb-6 inline-flex size-28 items-center justify-center rounded-full backdrop-blur">
          <Check className="size-16" strokeWidth={3} />
        </div>
        <h1 className="text-5xl font-bold tracking-tight">Delivered</h1>
        <p className="mt-3 text-base text-white/85">
          {formatNaira(cashCollected, currency)} collected from {recipientName}
        </p>
      </div>

      <div
        className="px-4"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.5rem)' }}
      >
        <button
          type="button"
          onClick={onNext}
          className="hover:bg-white active:bg-white/95 group flex w-full items-center gap-3 rounded-lg bg-white/95 p-4 text-left text-black shadow-lg"
        >
          <div className="bg-segnigo-green/10 text-segnigo-green flex size-12 shrink-0 items-center justify-center rounded-full">
            <Navigation className="size-5" />
          </div>
          <div className="flex-1">
            <p className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
              Next pickup
            </p>
            <p className="text-base font-semibold leading-tight">{nextPickupArea}</p>
          </div>
          <ChevronRight className="text-muted-foreground size-5 transition-transform group-active:translate-x-1" />
        </button>
      </div>
    </div>
  );
}

export default Success;
