import { ArrowLeft, Delete } from 'lucide-react';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

import type { RiderType } from './IdentifyEntry';

export interface CodeEntryProps {
  riderType: RiderType;
  identifier: string;
  onBack?: () => void;
  onResend?: () => void;
  onVerified?: (code: string) => void;
}

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;

export function CodeEntry({
  riderType,
  identifier,
  onBack,
  onResend,
  onVerified,
}: CodeEntryProps) {
  const [code, setCode] = useState('');
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = window.setTimeout(() => setResendIn((prev) => prev - 1), 1000);
    return () => window.clearTimeout(id);
  }, [resendIn]);

  useEffect(() => {
    if (code.length === CODE_LENGTH) {
      const id = window.setTimeout(() => onVerified?.(code), 250);
      return () => window.clearTimeout(id);
    }
  }, [code, onVerified]);

  const handleDigit = (digit: string) => {
    setCode((prev) => (prev.length >= CODE_LENGTH ? prev : prev + digit));
  };

  const handleBackspace = () => {
    setCode((prev) => prev.slice(0, -1));
  };

  const headline = riderType === 'partner' ? 'Enter your PIN' : 'Enter the code';
  const subtitle =
    riderType === 'partner'
      ? `Your 6-digit Segnigo PIN — set when you joined ${maskIdentifier(identifier, 'phone')}`
      : `Sent to ${maskIdentifier(identifier, 'email')}`;

  return (
    <div className="bg-background relative flex h-full min-h-[100dvh] w-full flex-col overflow-hidden">
      <header
        className="flex items-center justify-between px-4 py-3"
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
          2 of 2 · {riderType === 'partner' ? 'PIN' : 'Code'}
        </div>
        <span className="size-10" aria-hidden />
      </header>

      <div className="flex-1 overflow-y-auto px-6 pt-2 pb-4">
        <h1 className="text-foreground text-2xl font-bold leading-tight">{headline}</h1>
        <p className="text-muted-foreground mt-2 text-sm">{subtitle}</p>

        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: CODE_LENGTH }).map((_, idx) => {
            const filled = idx < code.length;
            const isNext = idx === code.length;
            return (
              <div
                // eslint-disable-next-line react/no-array-index-key -- fixed-length positional code boxes; index is the stable identity
                key={idx}
                className={cn(
                  'flex h-14 w-11 items-center justify-center rounded-md border text-2xl font-bold tabular-nums transition-colors',
                  filled && 'border-primary bg-primary/5 text-foreground',
                  !filled && isNext && 'border-primary',
                  !filled && !isNext && 'border-border text-muted-foreground',
                )}
              >
                {filled ? '•' : ''}
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          {resendIn > 0 ? (
            <p className="text-muted-foreground text-xs">
              Resend code in <span className="tabular-nums font-semibold">{resendIn}s</span>
            </p>
          ) : (
            <button
              type="button"
              onClick={() => {
                setResendIn(RESEND_SECONDS);
                setCode('');
                onResend?.();
              }}
              className="text-primary text-xs font-semibold"
            >
              Resend code
            </button>
          )}
        </div>
      </div>

      <div
        className="bg-muted/30 border-border border-t px-4 pt-4"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}
      >
        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <KeypadButton key={digit} onClick={() => handleDigit(digit)}>
              {digit}
            </KeypadButton>
          ))}
          <span aria-hidden />
          <KeypadButton onClick={() => handleDigit('0')}>0</KeypadButton>
          <KeypadButton onClick={handleBackspace} subdued>
            <Delete className="size-6" />
          </KeypadButton>
        </div>
      </div>
    </div>
  );
}

function KeypadButton({
  children,
  onClick,
  subdued = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  subdued?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex h-16 items-center justify-center rounded-xl text-3xl font-semibold tabular-nums transition-colors active:scale-95',
        subdued
          ? 'text-muted-foreground hover:bg-muted'
          : 'bg-card border-border text-foreground hover:bg-muted border shadow-sm',
      )}
    >
      {children}
    </button>
  );
}

function maskIdentifier(identifier: string, kind: 'phone' | 'email') {
  if (kind === 'phone') {
    const digits = identifier.replace(/\D/g, '');
    if (digits.length < 4) return identifier;
    return `+234 ${digits.slice(0, 3)} ••• ${digits.slice(-4)}`;
  }
  const [user, domain] = identifier.split('@');
  if (!user || !domain) return identifier;
  const masked = user.length > 2 ? `${user.slice(0, 2)}***` : `${user[0]}***`;
  return `${masked}@${domain}`;
}

export default CodeEntry;
