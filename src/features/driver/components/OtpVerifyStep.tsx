import { useEffect, useState } from 'react';

import { useResendDeliveryOtp } from '../api/queries';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 45;

export interface OtpVerifyStepProps {
  parcelId: string;
  onBack?: () => void;
  onVerified: (otp: string) => void;
}

export function OtpVerifyStep({ parcelId, onBack, onVerified }: OtpVerifyStepProps) {
  const [code, setCode] = useState('');
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);
  const resend = useResendDeliveryOtp();

  useEffect(() => {
    void resend.mutateAsync(parcelId).catch(() => undefined);
  }, [parcelId]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = window.setTimeout(() => setResendIn((v) => v - 1), 1000);
    return () => window.clearTimeout(id);
  }, [resendIn]);

  useEffect(() => {
    if (code.length === CODE_LENGTH) onVerified(code);
  }, [code, onVerified]);

  return (
    <div className="flex flex-1 flex-col px-4 py-6">
      <h2 className="text-foreground text-xl font-bold">Customer OTP</h2>
      <p className="text-muted-foreground mt-2 text-sm">
        Ask the customer for the 6-digit code sent to their phone.
      </p>
      <div className="mt-8 flex justify-center gap-2">
        {Array.from({ length: CODE_LENGTH }).map((_, idx) => (
          <div
            // eslint-disable-next-line react/no-array-index-key -- fixed-length positional code boxes; index is the stable identity
            key={idx}
            className={`flex h-14 w-11 items-center justify-center rounded-md border text-2xl font-bold tabular-nums ${
              idx < code.length ? 'border-primary bg-primary/5' : 'border-border'
            }`}
          >
            {idx < code.length ? '•' : ''}
          </div>
        ))}
      </div>
      <input
        type="text"
        inputMode="numeric"
        maxLength={CODE_LENGTH}
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH))}
        className="sr-only"
        aria-label="OTP code"
        autoFocus
      />
      <div className="mt-6 text-center">
        {resendIn > 0 ? (
          <p className="text-muted-foreground text-xs">
            Resend in <span className="tabular-nums font-semibold">{resendIn}s</span>
          </p>
        ) : (
          <button
            type="button"
            className="text-primary text-xs font-semibold"
            onClick={() => {
              void resend.mutateAsync(parcelId);
              setResendIn(RESEND_SECONDS);
              setCode('');
            }}
          >
            Resend OTP
          </button>
        )}
      </div>
      {onBack ? (
        <button type="button" onClick={onBack} className="text-muted-foreground mt-auto py-3 text-sm">
          Back
        </button>
      ) : null}
    </div>
  );
}
