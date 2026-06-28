import { useState } from 'react';

import { useDriverAuth } from '../context/DriverAuthContext';
import { CodeEntry } from './login/CodeEntry';
import { IdentifyEntry } from './login/IdentifyEntry';

export type LoginStep = 'identify' | 'code';

export interface LoginFlowProps {
  initialStep?: LoginStep;
  onSignedIn?: () => void;
  onCallDispatcher?: () => void;
}

export function LoginFlow({
  initialStep = 'identify',
  onSignedIn,
  onCallDispatcher,
}: LoginFlowProps) {
  const { requestOtp, loginWithOtp, loginWithPassword } = useDriverAuth();
  const [step, setStep] = useState<LoginStep>(initialStep);
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (step === 'identify') {
    return (
      <IdentifyEntry
        partnerDisabled
        onContinue={async (payload) => {
          if (payload.riderType === 'partner') return;
          setIdentifier(payload.identifier.trim().toLowerCase());
          setError(null);
          setLoading(true);
          try {
            await requestOtp(payload.identifier.trim().toLowerCase());
            setStep('code');
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not send code');
          } finally {
            setLoading(false);
          }
        }}
        onCallDispatcher={onCallDispatcher}
        continueDisabled={loading}
        error={error}
      />
    );
  }

  return (
    <CodeEntry
      riderType="segnigo"
      identifier={identifier}
      onBack={() => setStep('identify')}
      onResend={() => void requestOtp(identifier)}
      onVerified={async (code) => {
        setError(null);
        setLoading(true);
        try {
          await loginWithOtp(identifier, code);
          onSignedIn?.();
        } catch {
          try {
            await loginWithPassword(identifier, code);
            onSignedIn?.();
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Invalid code');
          }
        } finally {
          setLoading(false);
        }
      }}
    />
  );
}

export default LoginFlow;
