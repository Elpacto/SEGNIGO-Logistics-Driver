/**
 * Background Sync Service
 *
 * Provides utilities for registering and managing background sync operations.
 * Uses the Background Sync API to automatically sync changes when connection is restored.
 */

import { driverClient } from '@/features/driver/api/driverClient';
import { createLogger } from '@/lib/logger';
import { asLooseError } from '@/shared/utils/error-utils';

import { syncQueue, SyncQueueItem } from './syncQueue';

const logger = createLogger('BackgroundSync');

/**
 * Sync tags for different entity types
 */
export const SYNC_TAGS = {
  ORDERS: 'sync-orders',
  INVENTORY: 'sync-inventory',
  TRANSFERS: 'sync-transfers',
  PAYMENTS: 'sync-payments',
  DRIVER_ACTIONS: 'sync-driver-actions',
} as const;

export type SyncTag = (typeof SYNC_TAGS)[keyof typeof SYNC_TAGS];

/**
 * Check if Background Sync API is supported
 */
export function isBackgroundSyncSupported(): boolean {
  return 'serviceWorker' in navigator && 'sync' in ServiceWorkerRegistration.prototype;
}

/**
 * Register a background sync event
 *
 * @param tag - Sync tag identifying the type of sync
 * @returns Promise that resolves when sync is registered
 */
export async function registerBackgroundSync(tag: SyncTag): Promise<void> {
  if (!isBackgroundSyncSupported()) {
    logger.warn('Background Sync API not supported');
    return;
  }

  try {
    const registration = (await navigator.serviceWorker.ready) as ServiceWorkerRegistration & {
      sync: { register(tag: string): Promise<void> };
    };
    await registration.sync.register(tag);
    logger.debug('Registered sync event:', tag);
  } catch (_error) {
    logger.error('Failed to register sync:', _error);
    throw _error;
  }
}

/**
 * Queue an offline change and register for sync
 *
 * @param change - Change to queue
 * @param tag - Sync tag
 * @returns ID of queued item
 */
export async function queueOfflineChange(
  change: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retryCount' | 'lastRetryAt' | 'error'>,
  tag: SyncTag
): Promise<string> {
  // Add to sync queue
  const id = await syncQueue.add({ ...change, tag });

  // Register background sync (if supported)
  if (isBackgroundSyncSupported()) {
    try {
      await registerBackgroundSync(tag);
    } catch (_error) {
      logger.error('Failed to register sync, but change is queued:', _error);
    }
  }

  return id;
}

/**
 * Manually trigger sync for all queued items
 *
 * Fallback for browsers that don't support Background Sync API.
 *
 * @returns Sync result
 */
export async function manualSync(): Promise<{
  successCount: number;
  failureCount: number;
  conflictCount: number;
}> {
  logger.debug('Starting manual sync...');

  const items = await syncQueue.getAll();

  if (items.length === 0) {
    logger.debug('No items to sync');
    return { successCount: 0, failureCount: 0, conflictCount: 0 };
  }

  logger.debug('Syncing', items.length, 'items...');

  // Group items by tag for batch processing
  const itemsByTag = new Map<string, SyncQueueItem[]>();
  for (const item of items) {
    if (!itemsByTag.has(item.tag)) {
      itemsByTag.set(item.tag, []);
    }
    itemsByTag.get(item.tag)!.push(item);
  }

  let totalSuccessCount = 0;
  let totalFailureCount = 0;
  let totalConflictCount = 0;

  // Process each tag
  for (const tagItems of itemsByTag.values()) {
    const result = await syncBatch(tagItems);
    totalSuccessCount += result.successCount;
    totalFailureCount += result.failureCount;
    totalConflictCount += result.conflictCount;
  }

  logger.debug('Manual sync complete:', {
    successCount: totalSuccessCount,
    failureCount: totalFailureCount,
    conflictCount: totalConflictCount,
  });

  return {
    successCount: totalSuccessCount,
    failureCount: totalFailureCount,
    conflictCount: totalConflictCount,
  };
}

/**
 * Sync a batch of items
 *
 * @param items - Items to sync
 * @returns Sync result
 */
async function syncBatch(items: SyncQueueItem[]): Promise<{
  successCount: number;
  failureCount: number;
  conflictCount: number;
}> {
  if (items.length === 0) {
    return { successCount: 0, failureCount: 0, conflictCount: 0 };
  }

  logger.debug('Syncing batch:', items.length, 'items');

  // Split into batches of 50 items max
  const MAX_BATCH_SIZE = 50;
  const batches: SyncQueueItem[][] = [];

  for (let i = 0; i < items.length; i += MAX_BATCH_SIZE) {
    batches.push(items.slice(i, i + MAX_BATCH_SIZE));
  }

  let totalSuccessCount = 0;
  let totalFailureCount = 0;
  let totalConflictCount = 0;

  // Process each batch
  for (const batch of batches) {
    try {
      // Convert to backend format
      const changes = batch.map((item) => ({
        id: item.id,
        type: item.type,
        entityType: item.entityType,
        data: item.data,
        timestamp: item.timestamp,
        retryCount: item.retryCount,
      }));

      // Send to backend via the driver's own client (baseURL `/api`).
      // TODO(confirm endpoint): the exact `/v10` offline-sync batch route is not
      // yet finalized on the logistics backend; the call shape is preserved.
      const response = await driverClient.post<{
        results: Array<{
          id: string;
          success: boolean;
          entityId?: string;
          error?: string;
          conflict?: boolean;
          serverVersion?: unknown;
        }>;
        successCount: number;
        failureCount: number;
        conflictCount: number;
        processedAt: number;
      }>('/v10/sync/batch', { changes });

      totalSuccessCount += response.data.successCount;
      totalFailureCount += response.data.failureCount;
      totalConflictCount += response.data.conflictCount;

      // Process results
      for (const result of response.data.results) {
        if (result.success) {
          // Remove from queue
          await syncQueue.remove(result.id);
        } else {
          // Increment retry count
          await syncQueue.incrementRetry(result.id, result.error || 'Unknown error');
        }
      }
    } catch (error) {
      logger.error('Batch sync failed:', error);
      // Increment retry count for all items in failed batch
      for (const item of batch) {
        await syncQueue.incrementRetry(item.id, asLooseError(error).message || 'Network error');
      }
      totalFailureCount += batch.length;
    }
  }

  return {
    successCount: totalSuccessCount,
    failureCount: totalFailureCount,
    conflictCount: totalConflictCount,
  };
}

/**
 * Get current sync status
 *
 * @returns Sync status
 */
export async function getSyncStatus(): Promise<{
  pendingCount: number;
  isSyncing: boolean;
  lastSyncAt: number | null;
  lastError: string | null;
}> {
  const pendingCount = await syncQueue.getCount();

  // Get last sync time from localStorage
  const lastSyncAt = localStorage.getItem('lastSyncAt');
  const lastError = localStorage.getItem('lastSyncError');

  return {
    pendingCount,
    isSyncing: false, // Would need to track this in state
    lastSyncAt: lastSyncAt ? parseInt(lastSyncAt, 10) : null,
    lastError,
  };
}

/**
 * Clear sync queue
 */
export async function clearSyncQueue(): Promise<void> {
  await syncQueue.clear();
  localStorage.removeItem('lastSyncAt');
  localStorage.removeItem('lastSyncError');
  logger.debug('Sync queue cleared');
}
