import { useEffect } from 'react';

import {
  isPushNotificationSupported,
  requestNotificationPermission,
} from '@/services/pushNotifications';

import { useRegisterPushToken } from '../api/queries';

/**
 * Registers the driver's web push subscription with `/api/v10/devices/push-token`
 * when notification permission is already granted (profile mount).
 */
export function useRegisterDriverPush(): void {
  const { mutate } = useRegisterPushToken();

  useEffect(() => {
    if (!isPushNotificationSupported()) return;

    void (async () => {
      const permission = await requestNotificationPermission();
      if (permission !== 'granted') return;

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (!subscription) return;

      const p256dh = subscription.getKey('p256dh');
      const auth = subscription.getKey('auth');
      if (!p256dh || !auth) return;

      mutate({
        token: JSON.stringify({
          endpoint: subscription.endpoint,
          expirationTime: subscription.expirationTime,
          keys: {
            p256dh: btoa(String.fromCharCode(...new Uint8Array(p256dh))),
            auth: btoa(String.fromCharCode(...new Uint8Array(auth))),
          },
        }),
        platform: 'web',
      });
    })();
  }, [mutate]);
}
