import { useCallback, useState } from 'react';

import { generateIdempotencyKey } from '../api/driverClient';
import { useDeliverParcel, useUploadPod } from '../api/queries';
import { OtpVerifyStep } from '../components/OtpVerifyStep';
import { SignaturePad } from '../components/SignaturePad';
import { useDriverSync } from '../context/DriverSyncContext';
import { buildDeliverAction, buildPodAction, enqueueDriverAction } from '../offline/driverActionQueue';
import { CaptureProof } from './deliver/CaptureProof';
import { ConfirmCash } from './deliver/ConfirmCash';
import { Success } from './deliver/Success';

export type DeliverStep = 'photo' | 'otp' | 'cash' | 'success';

export interface DeliverFlowProps {
  parcelId: string;
  recipientName: string;
  codAmount: number;
  currency?: string;
  previewMode?: boolean;
  initialStep?: DeliverStep;
  onCancel?: () => void;
  onComplete?: () => void;
}

export function DeliverFlow({
  parcelId,
  recipientName,
  codAmount,
  currency = 'NGN',
  previewMode = false,
  initialStep = 'photo',
  onCancel,
  onComplete,
}: DeliverFlowProps) {
  const [step, setStep] = useState<DeliverStep>(initialStep);
  const [photoUri, setPhotoUri] = useState('');
  const [signatureUri, setSignatureUri] = useState('');
  const [otp, setOtp] = useState('');
  const [finalRecipient, setFinalRecipient] = useState(recipientName);
  const [cashCollected, setCashCollected] = useState(codAmount);
  const [error, setError] = useState<string | null>(null);

  const deliver = useDeliverParcel();
  const uploadPod = useUploadPod();
  const { isOnline, refreshPendingCount } = useDriverSync();

  const submitDelivery = useCallback(
    async (cash: number, otpCode: string) => {
      setError(null);
      const idempotencyKey = generateIdempotencyKey();
      const deliverBody = {
        otp: otpCode || undefined,
        cashCollected: cash,
        idempotencyKey,
      };

      try {
        if (previewMode) {
          setStep('success');
          return;
        }
        if (!isOnline) {
          await enqueueDriverAction(buildDeliverAction(parcelId, deliverBody));
          if (photoUri || signatureUri) {
            await enqueueDriverAction(
              buildPodAction(parcelId, {
                photoBase64: photoUri || undefined,
                signatureBase64: signatureUri || undefined,
                idempotencyKey: generateIdempotencyKey(),
              }),
            );
          }
          await refreshPendingCount();
          setStep('success');
          return;
        }

        await deliver.mutateAsync({ parcelId, ...deliverBody });
        if (photoUri || signatureUri) {
          await uploadPod.mutateAsync({
            parcelId,
            photoBase64: photoUri || undefined,
            signatureBase64: signatureUri || undefined,
            idempotencyKey: generateIdempotencyKey(),
          });
        }
        setStep('success');
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Delivery failed');
      }
    },
    [
      deliver,
      uploadPod,
      isOnline,
      parcelId,
      photoUri,
      signatureUri,
      refreshPendingCount,
      previewMode,
    ],
  );

  if (step === 'photo') {
    return (
      <CaptureProof
        onBack={onCancel}
        onCancel={onCancel}
        onCaptured={(uri) => {
          setPhotoUri(uri);
          setStep('otp');
        }}
      />
    );
  }

  if (step === 'otp') {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-background">
        <OtpVerifyStep
          parcelId={parcelId}
          onBack={() => setStep('photo')}
          onVerified={(code) => {
            setOtp(code);
            setStep('cash');
          }}
        />
        <div className="px-4 pb-6">
          <SignaturePad onChange={setSignatureUri} />
        </div>
      </div>
    );
  }

  if (step === 'cash') {
    return (
      <>
        <ConfirmCash
          recipientName={recipientName}
          codAmount={codAmount}
          currency={currency}
          photoPreviewUri={photoUri}
          onBack={() => setStep('otp')}
          onCancel={onCancel}
          onConfirm={({ recipientName: name, cashCollected: cash }) => {
            setFinalRecipient(name);
            setCashCollected(cash);
            void submitDelivery(cash, otp);
          }}
        />
        {error ? (
          <p className="text-destructive px-4 pb-4 text-sm" role="alert">
            {error}
          </p>
        ) : null}
      </>
    );
  }

  return (
    <Success
      recipientName={finalRecipient}
      cashCollected={cashCollected}
      currency={currency}
      onAutoAdvance={onComplete}
      onNext={onComplete}
    />
  );
}

export default DeliverFlow;
