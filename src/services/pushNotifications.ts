/**
 * Push Notifications Service
 *
 * Frontend utility for managing push notification subscriptions
 * and requesting user permission.
 *
 * Features:
 * - Request notification permission
 * - Subscribe to push notifications
 * - Unsubscribe from push notifications
 * - Check subscription status
 */

import { driverClient } from '@/features/driver/api/driverClient';
import { createLogger } from '@/lib/logger';

// Driver push subscriptions register against the logistics device endpoint.
const DRIVER_PUSH_TOKEN_ENDPOINT = '/v10/devices/push-token';

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY;
const logger = createLogger('PushNotifications');

// Debug: Log if VAPID key is configured (only in development)
if (import.meta.env.DEV) {
  logger.debug('VAPID key configured:', !!VAPID_PUBLIC_KEY);
}

/**
 * Validate VAPID public key format
 * VAPID keys should be base64url encoded and at least 65 bytes when decoded
 */
function isValidVapidKey(key: string | undefined): key is string {
  if (!key || typeof key !== 'string') {
    return false;
  }

  // VAPID public keys should be around 87 characters in base64url format
  if (key.length < 50) {
    return false;
  }

  try {
    // Try to convert it - this will throw if invalid
    urlBase64ToUint8Array(key);
    return true;
  } catch {
    return false;
  }
}

/**
 * Convert base64 VAPID public key to Uint8Array
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

/**
 * Check if browser supports push notifications
 */
export function isPushNotificationSupported(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

/**
 * Get current notification permission status
 */
export function getNotificationPermission(): NotificationPermission {
  if (!isPushNotificationSupported()) {
    return 'denied';
  }
  return Notification.permission;
}

/**
 * Request notification permission from user
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isPushNotificationSupported()) {
    logger.warn('Push notifications are not supported in this browser');
    return 'denied';
  }

  if (Notification.permission === 'granted') {
    return 'granted';
  }

  if (Notification.permission === 'denied') {
    logger.warn('Push notification permission was previously denied');
    return 'denied';
  }

  // Request permission
  const permission = await Notification.requestPermission();
  return permission;
}

/**
 * Subscribe to push notifications
 * Registers service worker and creates push subscription
 */
export async function subscribeToPushNotifications(): Promise<{
  success: boolean;
  subscription?: PushSubscription;
  error?: string;
}> {
  try {
    // Check support
    if (!isPushNotificationSupported()) {
      return {
        success: false,
        error: 'Push notifications are not supported in this browser',
      };
    }

    // Check VAPID key with proper validation
    if (!isValidVapidKey(VAPID_PUBLIC_KEY)) {
      logger.error('VAPID_PUBLIC_KEY is missing or invalid in environment');
      return {
        success: false,
        error: 'Push notifications are not properly configured. Please contact support.',
      };
    }

    // Request permission
    const permission = await requestNotificationPermission();
    if (permission !== 'granted') {
      return {
        success: false,
        error: 'Notification permission denied',
      };
    }

    // Get service worker registration
    const registration = await navigator.serviceWorker.ready;

    // Check for existing subscription
    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      // Create new subscription
      const convertedVapidKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY as string);

      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedVapidKey as unknown as BufferSource,
      });
    }

    // Send subscription to the logistics device endpoint via the driver client.
    // Mirrors the canonical `useRegisterPushToken` payload shape
    // (`{ token: JSON.stringify(subscription), platform }`).
    await driverClient.post(DRIVER_PUSH_TOKEN_ENDPOINT, {
      token: JSON.stringify({
        endpoint: subscription.endpoint,
        expirationTime: subscription.expirationTime,
        keys: {
          p256dh: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey('p256dh')!))),
          auth: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey('auth')!))),
        },
      }),
      platform: 'web',
    });

    // If we reach here, the request was successful (no exception thrown)
    logger.debug('Successfully subscribed to push notifications');
    return { success: true, subscription };
  } catch (_error) {
    logger.error('Failed to subscribe to push notifications:', _error);
    return {
      success: false,
      error: _error instanceof Error ? _error.message : 'Unknown error',
    };
  }
}

/**
 * Unsubscribe from push notifications
 */
export async function unsubscribeFromPushNotifications(): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    if (!isPushNotificationSupported()) {
      return {
        success: false,
        error: 'Push notifications are not supported',
      };
    }

    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      return { success: true }; // Already unsubscribed
    }

    // Unsubscribe from push manager
    const unsubscribed = await subscription.unsubscribe();

    if (unsubscribed) {
      // Remove subscription from the logistics device endpoint.
      // TODO(confirm endpoint): the exact `/v10` push-token removal route is not
      // yet finalized; the call shape is preserved via the driver client.
      try {
        await driverClient.delete(DRIVER_PUSH_TOKEN_ENDPOINT, {
          data: { endpoint: subscription.endpoint },
        });
      } catch (backendError) {
        // Don't fail if backend removal fails - subscription is already removed locally
        logger.warn(
          'Failed to remove subscription from backend (may already be removed):',
          backendError
        );
      }

      logger.debug('Successfully unsubscribed from push notifications');
      return { success: true };
    } else {
      return {
        success: false,
        error: 'Failed to unsubscribe from push manager',
      };
    }
  } catch (_error) {
    logger.error('Failed to unsubscribe from push notifications:', _error);
    return {
      success: false,
      error: _error instanceof Error ? _error.message : 'Unknown error',
    };
  }
}

/**
 * Check if user is currently subscribed to push notifications
 */
export async function checkPushSubscription(): Promise<{
  isSubscribed: boolean;
  subscription?: PushSubscription;
}> {
  try {
    if (!isPushNotificationSupported()) {
      return { isSubscribed: false };
    }

    if (Notification.permission !== 'granted') {
      return { isSubscribed: false };
    }

    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();

    return {
      isSubscribed: !!subscription,
      subscription: subscription || undefined,
    };
  } catch (_error) {
    logger.error('Failed to check push subscription:', _error);
    return { isSubscribed: false };
  }
}

/**
 * Show a test notification (for testing purposes)
 */
export function showTestNotification(): void {
  if (!isPushNotificationSupported()) {
    logger.warn('Notifications are not supported');
    return;
  }

  if (Notification.permission !== 'granted') {
    logger.warn('Notification permission not granted');
    return;
  }

  new Notification('Test Notification', {
    body: 'This is a test notification from Segnigo ElPacto',
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    // `vibrate` is supported by browsers but not in lib.dom's NotificationOptions
    vibrate: [200, 100, 200],
  } as NotificationOptions & { vibrate?: number[] });
}
