import { ArrowLeft, Camera, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';


export interface CaptureProofProps {
  onBack?: () => void;
  onCancel?: () => void;
  onCaptured?: (photoUri: string) => void;
}

export function CaptureProof({ onBack, onCancel, onCaptured }: CaptureProofProps) {
  const [captured, setCaptured] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch {
        /* fallback UI still allows skip via capture button */
      }
    }
    void startCamera();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video) {
      setCaptured('data:image/png;base64,');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0);
    setCaptured(canvas.toDataURL('image/jpeg', 0.85));
  };

  return (
    <div className="relative flex h-full min-h-[100dvh] w-full flex-col overflow-hidden bg-black text-white">
      <header
        className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={onBack}
          className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 backdrop-blur"
          aria-label="Back"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="bg-white/10 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur">
          1 of 3 · Photo
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 backdrop-blur"
          aria-label="Cancel"
        >
          <X className="size-5" />
        </button>
      </header>

      <div className="relative flex-1">
        {captured ? (
          <img src={captured} alt="Delivery proof" className="size-full object-contain" />
        ) : (
          <video ref={videoRef} className="size-full object-cover" playsInline muted />
        )}
      </div>

      <div
        className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center px-4 pt-4"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.5rem)' }}
      >
        {!captured && (
          <p className="mb-4 text-center text-sm font-medium text-white/80">
            Take a photo of the delivered parcel
          </p>
        )}
        {captured ? (
          <div className="grid w-full grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setCaptured(null)}
              className="flex h-14 min-h-[44px] items-center justify-center gap-2 rounded-md border border-white/30 bg-transparent font-semibold"
            >
              <RotateCcw className="size-5" />
              Retake
            </button>
            <button
              type="button"
              onClick={() => onCaptured?.(captured)}
              className="bg-primary flex h-14 min-h-[44px] items-center justify-center rounded-md font-semibold"
            >
              Use photo
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={takePhoto}
            className="inline-flex size-24 items-center justify-center rounded-full bg-white ring-4 ring-white/30 transition-transform active:scale-95"
            aria-label="Take photo"
          >
            <Camera className="size-8 text-black" />
          </button>
        )}
      </div>
    </div>
  );
}

export default CaptureProof;
