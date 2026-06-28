import { useState } from 'react';

import { logger } from '@/lib/logger';

import { CashRemitList } from './endofshift/CashRemitList';
import { Receipt } from './endofshift/Receipt';

export type EndOfShiftStep = 'list' | 'receipt';

export interface RemittedParcel {
  id: string;
  recipientName: string;
  cashCollected: number;
  deliveredAt: string;
}

export interface EndOfShiftProps {
  riderName?: string;
  shiftDate?: string;
  parcels?: RemittedParcel[];
  initialStep?: EndOfShiftStep;
  onCancel?: () => void;
  onDone?: () => void;
}

export function EndOfShift({
  riderName = 'Driver',
  shiftDate,
  parcels = [],
  initialStep = 'list',
  onCancel,
  onDone,
}: EndOfShiftProps) {
  const [step, setStep] = useState<EndOfShiftStep>(initialStep);
  const totalCash = parcels.reduce((sum, parcel) => sum + parcel.cashCollected, 0);
  const resolvedShiftDate = shiftDate ?? new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  if (step === 'list') {
    return (
      <CashRemitList
        riderName={riderName}
        shiftDate={resolvedShiftDate}
        totalCash={totalCash}
        parcels={parcels}
        onBack={onCancel}
        onCancel={onCancel}
        onConfirm={() => setStep('receipt')}
      />
    );
  }

  return (
    <Receipt
      riderName={riderName}
      shiftDate={resolvedShiftDate}
      totalCash={totalCash}
      parcelCount={parcels.length}
      remittedAt="17:08"
      remittanceId="RMT-241009-TND"
      onDone={onDone}
      onShare={() => logger.debug('share receipt')}
    />
  );
}

export default EndOfShift;
