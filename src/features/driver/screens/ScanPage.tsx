import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, ScanLine } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { useParcelLookup } from '../api/queries';

export function ScanPage() {
  const navigate = useNavigate();
  const [manualRef, setManualRef] = useState('');
  const [debouncedRef, setDebouncedRef] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedRef(manualRef.trim()), 350);
    return () => window.clearTimeout(id);
  }, [manualRef]);

  const { data, isFetching, isError } = useParcelLookup(debouncedRef, debouncedRef.length >= 3);

  useEffect(() => {
    if (!data?.id) return;
    navigate({ to: '/driver/parcels/$id', params: { id: data.id } });
  }, [data, navigate]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let detector: BarcodeDetector | null = null;

    async function start() {
      if (!('BarcodeDetector' in window)) return;
      try {
        detector = new BarcodeDetector({ formats: ['code_128', 'qr_code', 'ean_13'] });
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const tick = async () => {
          if (!detector || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            const ref = codes[0]?.rawValue;
            if (ref) {
              setManualRef(ref);
              return;
            }
          } catch {
            /* ignore frame errors */
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      } catch {
        setScanError('Camera unavailable — use manual entry.');
      }
    }

    void start();
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="flex h-full min-h-[100dvh] flex-col">
      <header
        className="border-border flex items-center gap-3 border-b px-4 py-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={() => navigate({ to: '/driver' })}
          className="hover:bg-muted inline-flex size-11 items-center justify-center rounded-full"
          aria-label="Back"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-foreground text-base font-semibold">Scan parcel</h1>
      </header>

      <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
        <video ref={videoRef} className="size-full object-cover" playsInline muted />
        {!('BarcodeDetector' in window) && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 p-6 text-center text-sm text-white">
            Barcode scanning not supported in this browser. Enter the tracking number below.
          </div>
        )}
        {scanError ? (
          <p className="absolute bottom-2 left-2 right-2 rounded bg-black/70 p-2 text-xs text-white">
            {scanError}
          </p>
        ) : null}
      </div>

      <div className="space-y-3 p-4">
        <label className="block">
          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
            Tracking number
          </span>
          <div className="border-border focus-within:border-primary mt-2 flex items-center gap-2 rounded-md border px-3 py-3">
            <ScanLine className="text-muted-foreground size-4" />
            <input
              value={manualRef}
              onChange={(e) => setManualRef(e.target.value)}
              placeholder="SGN-… or scan barcode"
              className="text-foreground w-full bg-transparent text-base outline-none"
              autoComplete="off"
            />
          </div>
        </label>
        {isFetching && debouncedRef.length >= 3 ? (
          <p className="text-muted-foreground text-sm">Looking up…</p>
        ) : null}
        {isError && debouncedRef.length >= 3 ? (
          <p className="text-destructive text-sm" role="alert">
            Parcel not found or not assigned to you.
          </p>
        ) : null}
      </div>
    </div>
  );
}

declare global {
  interface BarcodeDetector {
    detect(source: ImageBitmapSource): Promise<Array<{ rawValue?: string }>>;
  }
  var BarcodeDetector: {
    new (options?: { formats: string[] }): BarcodeDetector;
  };
}
