import { SYNC_TAGS, queueOfflineChange } from '@/services/backgroundSync';

import { driverClient, generateIdempotencyKey, idempotencyHeaders } from '../api/driverClient';
import type {
  DeliverParcelPayload,
  FailDeliveryPayload,
  PartialDeliverPayload,
  PickupFailPayload,
  PodPayload,
} from '../api/types';

const DB_NAME = 'segnigo-driver-actions';
const STORE_NAME = 'actions';
const DB_VERSION = 1;

export type DriverActionType =
  | 'pickup'
  | 'pickup-fail'
  | 'deliver'
  | 'deliver-partial'
  | 'fail'
  | 'pod';

export interface DriverQueuedAction {
  id: string;
  parcelId: string;
  type: DriverActionType;
  payload: Record<string, unknown>;
  idempotencyKey: string;
  createdAt: number;
  retryCount: number;
  lastError: string | null;
  status: 'pending' | 'conflict';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('parcelId', 'parcelId', { unique: false });
        store.createIndex('status', 'status', { unique: false });
      }
    };
  });
}

async function readAll(): Promise<DriverQueuedAction[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve((request.result as DriverQueuedAction[]) ?? []);
    tx.oncomplete = () => db.close();
  });
}

async function put(action: DriverQueuedAction): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(action);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
    tx.oncomplete = () => db.close();
  });
}

async function remove(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(id);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
    tx.oncomplete = () => db.close();
  });
}

export async function getPendingDriverActionCount(): Promise<number> {
  const all = await readAll();
  return all.filter((a) => a.status === 'pending').length;
}

export async function enqueueDriverAction(
  action: Omit<DriverQueuedAction, 'id' | 'createdAt' | 'retryCount' | 'lastError' | 'status'>,
): Promise<string> {
  const id = crypto.randomUUID();
  const item: DriverQueuedAction = {
    ...action,
    id,
    createdAt: Date.now(),
    retryCount: 0,
    lastError: null,
    status: 'pending',
  };
  await put(item);
  await queueOfflineChange(
    {
      tag: SYNC_TAGS.DRIVER_ACTIONS,
      type: 'UPDATE',
      entityType: 'DRIVER_ACTION',
      data: item,
    },
    SYNC_TAGS.DRIVER_ACTIONS,
  );
  return id;
}

async function executeAction(action: DriverQueuedAction): Promise<void> {
  const headers = idempotencyHeaders(action.idempotencyKey);
  const { parcelId, type, payload } = action;

  switch (type) {
    case 'pickup':
      await driverClient.post(`/v10/parcels/${parcelId}/pickup`, payload, { headers });
      break;
    case 'pickup-fail':
      await driverClient.post(`/v10/parcels/${parcelId}/pickup/fail`, payload, { headers });
      break;
    case 'deliver':
      await driverClient.post(`/v10/parcels/${parcelId}/deliver`, payload, { headers });
      break;
    case 'deliver-partial':
      await driverClient.post(`/v10/parcels/${parcelId}/deliver/partial`, payload, { headers });
      break;
    case 'fail':
      await driverClient.post(`/v10/parcels/${parcelId}/fail`, payload, { headers });
      break;
    case 'pod':
      await driverClient.post(`/v10/parcels/${parcelId}/pod`, payload, { headers });
      break;
    default:
      throw new Error(`Unknown driver action type: ${type satisfies never}`);
  }
}

export async function flushDriverActionQueue(): Promise<{ conflicts: DriverQueuedAction[] }> {
  const pending = (await readAll()).filter((a) => a.status === 'pending');
  const conflicts: DriverQueuedAction[] = [];

  for (const action of pending) {
    try {
      await executeAction(action);
      await remove(action.id);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 409 || status === 422) {
        const conflict: DriverQueuedAction = {
          ...action,
          status: 'conflict',
          lastError: err instanceof Error ? err.message : 'Conflict',
        };
        await put(conflict);
        conflicts.push(conflict);
      } else {
        await put({
          ...action,
          retryCount: action.retryCount + 1,
          lastError: err instanceof Error ? err.message : 'Sync failed',
        });
      }
    }
  }

  return { conflicts };
}

export function buildPickupAction(parcelId: string) {
  const idempotencyKey = generateIdempotencyKey();
  return {
    parcelId,
    type: 'pickup' as const,
    payload: { idempotencyKey },
    idempotencyKey,
  };
}

export function buildDeliverAction(parcelId: string, body: DeliverParcelPayload) {
  return {
    parcelId,
    type: 'deliver' as const,
    payload: body as unknown as Record<string, unknown>,
    idempotencyKey: body.idempotencyKey,
  };
}

export function buildPartialDeliverAction(parcelId: string, body: PartialDeliverPayload) {
  return {
    parcelId,
    type: 'deliver-partial' as const,
    payload: body as unknown as Record<string, unknown>,
    idempotencyKey: body.idempotencyKey,
  };
}

export function buildFailAction(parcelId: string, body: FailDeliveryPayload) {
  return {
    parcelId,
    type: 'fail' as const,
    payload: body as unknown as Record<string, unknown>,
    idempotencyKey: body.idempotencyKey,
  };
}

export function buildPickupFailAction(parcelId: string, body: PickupFailPayload) {
  return {
    parcelId,
    type: 'pickup-fail' as const,
    payload: body as unknown as Record<string, unknown>,
    idempotencyKey: body.idempotencyKey,
  };
}

export function buildPodAction(parcelId: string, body: PodPayload) {
  return {
    parcelId,
    type: 'pod' as const,
    payload: body as unknown as Record<string, unknown>,
    idempotencyKey: body.idempotencyKey,
  };
}
