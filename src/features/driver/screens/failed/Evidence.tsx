import { ArrowLeft, Camera, Mic, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

export interface EvidenceProps {
  onBack?: () => void;
  onCancel?: () => void;
  onContinue?: (payload: { photoUri?: string; voiceNoteUri?: string }) => void;
}

export function Evidence({ onBack, onCancel, onContinue }: EvidenceProps) {
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [voiceState, setVoiceState] = useState<'idle' | 'recording' | 'recorded'>(
    'idle',
  );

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
          2 of 3 · Evidence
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
        <p className="text-muted-foreground text-sm">
          Optional. Adds context for the dispatcher when they review the failure.
        </p>

        <section className="bg-card border-border rounded-lg border p-4">
          <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
            Photo
          </span>
          {photoUri ? (
            <div className="mt-2 flex items-center gap-3">
              <div className="size-20 shrink-0 rounded-md bg-gradient-to-br from-neutral-400 via-neutral-300 to-neutral-400" />
              <div className="flex-1">
                <p className="text-foreground text-sm font-medium">Photo captured</p>
                <button
                  type="button"
                  onClick={() => setPhotoUri(undefined)}
                  className="text-muted-foreground hover:text-foreground mt-1 inline-flex items-center gap-1 text-xs"
                >
                  <RotateCcw className="size-3" />
                  Retake
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPhotoUri('preview://placeholder')}
              className="border-border hover:border-primary/40 hover:bg-muted/40 mt-2 flex w-full items-center justify-center gap-2 rounded-md border border-dashed py-6 text-sm font-medium"
            >
              <Camera className="size-5" />
              Take a photo
            </button>
          )}
        </section>

        <section className="bg-card border-border rounded-lg border p-4">
          <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
            Voice note
          </span>
          {voiceState === 'recorded' ? (
            <div className="mt-2 flex items-center gap-3">
              <div className="bg-segnigo-green/15 text-segnigo-green flex size-12 shrink-0 items-center justify-center rounded-full">
                <Mic className="size-5" />
              </div>
              <Waveform />
              <button
                type="button"
                onClick={() => setVoiceState('idle')}
                className="text-muted-foreground hover:text-foreground text-xs"
              >
                Clear
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                setVoiceState((prev) =>
                  prev === 'idle' ? 'recording' : 'recorded',
                )
              }
              className={cn(
                'mt-2 flex w-full items-center justify-center gap-2 rounded-md border py-6 text-sm font-medium transition-colors',
                voiceState === 'recording'
                  ? 'border-status-negative bg-status-negative/10 text-status-negative animate-pulse'
                  : 'border-border border-dashed',
              )}
            >
              <Mic className="size-5" />
              {voiceState === 'recording' ? 'Tap to stop' : 'Tap to record'}
            </button>
          )}
        </section>
      </div>

      <div
        className="bg-background border-border absolute inset-x-0 bottom-0 border-t px-4 pt-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={() =>
            onContinue?.({
              photoUri,
              voiceNoteUri: voiceState === 'recorded' ? 'preview://voice' : undefined,
            })
          }
          className="bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80 flex h-16 w-full items-center justify-center rounded-md text-base font-semibold"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

function Waveform() {
  const bars = [4, 8, 5, 11, 7, 13, 6, 9, 4, 10, 7, 5, 8, 6, 4];
  return (
    <div className="flex flex-1 items-center gap-0.5">
      {bars.map((h, i) => (
        <span
          // eslint-disable-next-line react/no-array-index-key -- static positional waveform bars (constant array, never reorders)
          key={i}
          className="bg-segnigo-green/70 w-1 rounded-full"
          style={{ height: `${h * 2}px` }}
        />
      ))}
    </div>
  );
}

export default Evidence;
