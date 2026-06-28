import { Mail, Phone } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

export type RiderType = 'partner' | 'segnigo';

export interface IdentifyEntryProps {
  initialRiderType?: RiderType;
  partnerDisabled?: boolean;
  continueDisabled?: boolean;
  error?: string | null;
  onContinue?: (payload: { riderType: RiderType; identifier: string }) => void;
  onCallDispatcher?: () => void;
}

export function IdentifyEntry({
  initialRiderType = 'segnigo',
  partnerDisabled = false,
  continueDisabled = false,
  error = null,
  onContinue,
  onCallDispatcher,
}: IdentifyEntryProps) {
  const [riderType, setRiderType] = useState<RiderType>(
    partnerDisabled ? 'segnigo' : initialRiderType,
  );
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const identifier = riderType === 'partner' ? phone : email;
  const canContinue = identifier.trim().length > 0;

  return (
    <div className="relative flex h-full min-h-[100dvh] w-full flex-col overflow-hidden">
      <div
        className="bg-segnigo-green text-white"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 3.5rem)' }}
      >
        <div className="px-6 pb-16">
          <Wordmark />
          <h1 className="mt-8 text-3xl font-bold leading-tight">Welcome back</h1>
          <p className="mt-1 text-sm text-white/85">Sign in to start your shift</p>
        </div>
      </div>

      <div className="bg-background -mt-12 flex-1 rounded-t-3xl px-6 pt-6">
        {!partnerDisabled ? (
          <div className="bg-muted inline-flex w-full rounded-full p-1">
            {(['partner', 'segnigo'] as RiderType[]).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setRiderType(kind)}
                className={cn(
                  'flex-1 rounded-full py-2 text-xs font-semibold transition-colors',
                  riderType === kind
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {kind === 'partner' ? 'Partner rider' : 'Segnigo rider'}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-xs">
            Sign in with your Segnigo logistics work email.
          </p>
        )}

        <p className="text-muted-foreground mt-4 text-xs">
          {riderType === 'partner'
            ? 'Riding for a delivery partner attached to a Segnigo merchant.'
            : "On Segnigo's own logistics team."}
        </p>

        <div className="mt-5">
          {riderType === 'partner' ? (
            <PhoneInput value={phone} onChange={setPhone} />
          ) : (
            <EmailInput value={email} onChange={setEmail} />
          )}
        </div>
      </div>

      <div
        className="bg-background px-6 pt-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' }}
      >
        {error ? (
          <p className="text-destructive mb-2 text-sm" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => onContinue?.({ riderType, identifier })}
          disabled={!canContinue || continueDisabled}
          className="bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80 disabled:bg-muted disabled:text-muted-foreground flex h-16 w-full min-h-[44px] items-center justify-center rounded-md text-base font-semibold transition-colors"
        >
          {continueDisabled ? 'Sending code…' : 'Continue'}
        </button>
        <button
          type="button"
          onClick={onCallDispatcher}
          className="text-muted-foreground hover:text-foreground mx-auto mt-4 block text-xs font-medium"
        >
          Need help? Call dispatcher
        </button>
      </div>
    </div>
  );
}

function Wordmark() {
  return (
    <div className="flex items-center gap-2 text-white">
      <span className="inline-flex size-9 items-center justify-center rounded-md bg-white/15 text-base font-bold backdrop-blur">
        S
      </span>
      <span className="text-lg font-semibold tracking-tight">Segnigo Rider</span>
    </div>
  );
}

function PhoneInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
        Phone number
      </span>
      <div className="border-border focus-within:border-primary mt-2 flex items-center gap-2 rounded-md border px-3 py-3">
        <div className="bg-muted flex items-center gap-1.5 rounded px-2 py-1 text-sm font-semibold">
          <Flag />
          +234
        </div>
        <Phone className="text-muted-foreground size-4" />
        <input
          type="tel"
          inputMode="tel"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="803 000 0000"
          className="text-foreground tabular-nums w-full bg-transparent text-base font-medium outline-none"
        />
      </div>
    </label>
  );
}

function EmailInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
        Work email
      </span>
      <div className="border-border focus-within:border-primary mt-2 flex items-center gap-2 rounded-md border px-3 py-3">
        <Mail className="text-muted-foreground size-4" />
        <input
          type="email"
          inputMode="email"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="name@segnigo.com"
          className="text-foreground w-full bg-transparent text-base font-medium outline-none"
        />
      </div>
    </label>
  );
}

function Flag() {
  return (
    <span
      aria-hidden
      className="inline-block size-4 overflow-hidden rounded-sm ring-1 ring-black/10"
    >
      <span className="grid h-full grid-cols-3">
        <span className="bg-segnigo-green" />
        <span className="bg-white" />
        <span className="bg-segnigo-green" />
      </span>
    </span>
  );
}

export default IdentifyEntry;
