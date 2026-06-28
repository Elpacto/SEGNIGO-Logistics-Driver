import { Check, Share2, X } from 'lucide-react';
import { useMemo } from 'react';

export interface ReceiptProps {
  riderName: string;
  shiftDate: string;
  totalCash: number;
  parcelCount: number;
  remittedAt: string;
  remittanceId: string;
  onDone?: () => void;
  onShare?: () => void;
}

function formatNaira(amount: number) {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function Receipt({
  riderName,
  shiftDate,
  totalCash,
  parcelCount,
  remittedAt,
  remittanceId,
  onDone,
  onShare,
}: ReceiptProps) {
  const qrGrid = useMemo(() => buildQrGrid(remittanceId), [remittanceId]);

  return (
    <div className="bg-muted/30 relative flex h-full min-h-[100dvh] w-full flex-col overflow-hidden">
      <header
        className="flex items-center justify-end px-4 py-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={onDone}
          className="hover:bg-muted -mr-2 inline-flex size-10 items-center justify-center rounded-full"
          aria-label="Close"
        >
          <X className="size-5" />
        </button>
      </header>

      <div
        className="flex-1 overflow-y-auto px-4 pb-6"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 7rem)' }}
      >
        <div className="bg-segnigo-green/15 text-segnigo-green mx-auto mb-4 inline-flex size-16 items-center justify-center rounded-full">
          <Check className="size-9" strokeWidth={3} />
        </div>

        <h1 className="text-foreground text-center text-2xl font-bold leading-tight">
          Cash remitted
        </h1>
        <p className="text-muted-foreground mt-1 text-center text-sm">
          Show this to your dispatcher to scan
        </p>

        <article className="bg-card border-segnigo-green mt-6 overflow-hidden rounded-lg border-2 shadow-lg">
          <div className="bg-segnigo-green px-4 py-3 text-white">
            <p className="text-[10px] font-semibold uppercase tracking-wider opacity-80">
              Segnigo Rider Remittance
            </p>
            <p className="text-base font-bold leading-tight">{riderName}</p>
            <p className="text-[11px] opacity-90">{shiftDate}</p>
          </div>
          <div className="space-y-3 px-4 py-4">
            <Row label="Cash remitted" value={formatNaira(totalCash)} emphasize />
            <Row label="Deliveries" value={`${parcelCount}`} />
            <Row label="Remitted at" value={remittedAt} />
            <Row label="Remittance ID" value={remittanceId} mono />
          </div>
          <div className="border-border border-t bg-white p-5">
            <QrPlaceholder grid={qrGrid} />
            <p className="text-muted-foreground mt-3 text-center text-[11px]">
              Dispatcher app · scan to acknowledge
            </p>
          </div>
        </article>
      </div>

      <div
        className="bg-background border-border absolute inset-x-0 bottom-0 grid grid-cols-3 gap-2 border-t px-4 pt-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}
      >
        <button
          type="button"
          onClick={onShare}
          className="border-border hover:bg-muted col-span-1 flex h-14 items-center justify-center gap-1.5 rounded-md border text-sm font-semibold"
        >
          <Share2 className="size-4" />
          Share
        </button>
        <button
          type="button"
          onClick={onDone}
          className="bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80 col-span-2 flex h-14 items-center justify-center rounded-md text-base font-semibold"
        >
          Done
        </button>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  emphasize = false,
  mono = false,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-muted-foreground text-xs">{label}</span>
      <span
        className={
          (emphasize
            ? 'text-foreground text-xl font-bold tabular-nums'
            : 'text-foreground text-sm font-semibold tabular-nums') +
          (mono ? ' font-mono text-[11px]' : '')
        }
      >
        {value}
      </span>
    </div>
  );
}

function QrPlaceholder({ grid }: { grid: boolean[][] }) {
  return (
    <div
      role="img"
      aria-label="QR code"
      className="mx-auto"
      style={{ width: '180px' }}
    >
      <div
        className="grid gap-0"
        style={{ gridTemplateColumns: `repeat(${grid.length}, minmax(0, 1fr))` }}
      >
        {grid.flatMap((row, y) =>
          row.map((on, x) => (
            <span
              // eslint-disable-next-line react/no-array-index-key -- positional QR matrix cells indexed by (row, col); never reorders
              key={`${y}-${x}`}
              aria-hidden
              className={on ? 'bg-foreground aspect-square' : 'bg-background aspect-square'}
            />
          )),
        )}
      </div>
    </div>
  );
}

function buildQrGrid(seed: string): boolean[][] {
  const size = 17;
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 33 + seed.charCodeAt(i)) >>> 0;
  }
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      hash = (hash * 1664525 + 1013904223) >>> 0;
      grid[y][x] = (hash & 1) === 1;
    }
  }
  applyFinder(grid, 0, 0);
  applyFinder(grid, 0, size - 7);
  applyFinder(grid, size - 7, 0);
  return grid;
}

function applyFinder(grid: boolean[][], y0: number, x0: number) {
  for (let y = 0; y < 7; y += 1) {
    for (let x = 0; x < 7; x += 1) {
      const onBorder = y === 0 || y === 6 || x === 0 || x === 6;
      const inCore = y >= 2 && y <= 4 && x >= 2 && x <= 4;
      grid[y0 + y][x0 + x] = onBorder || inCore;
    }
  }
}

export default Receipt;
