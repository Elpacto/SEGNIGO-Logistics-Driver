/**
 * Sync Queue Service
 *
 * Manages offline sync queue using IndexedDB.
 * Stores changes made while offline and syncs them when connection is restored.
 */

export interface SyncQueueItem {
  id: string; // UUID
  tag: string; // 'sync-orders', 'sync-inventory', etc.
  type: string; // 'CREATE', 'UPDATE', 'DELETE'
  entityType: string; // 'ORDER', 'INVENTORY', 'TRANSFER', 'PAYMENT'
  data: unknown; // Request payload
  timestamp: number; // When added (Unix timestamp)
  retryCount: number; // Number of failed attempts
  lastRetryAt: number | null; // Last retry timestamp
  error: string | null; // Last error message
}

const DB_NAME = 'segnigo-sync-queue';
const DB_VERSION = 1;
const STORE_NAME = 'syncQueue';

/**
 * Open IndexedDB connection
 */
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Create object store if it doesn't exist
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });

        // Create indexes for querying
        store.createIndex('tag', 'tag', { unique: false });
        store.createIndex('timestamp', 'timestamp', { unique: false });
        store.createIndex('retryCount', 'retryCount', { unique: false });
      }
    };
  });
}

/**
 * Generate UUID v4
 */
function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Sync Queue Manager
 */
class SyncQueueManager {
  /**
   * Add item to sync queue
   */
  async add(
    item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retryCount' | 'lastRetryAt' | 'error'>
  ): Promise<string> {
    const db = await openDatabase();
    const id = generateId();

    const queueItem: SyncQueueItem = {
      ...item,
      id,
      timestamp: Date.now(),
      retryCount: 0,
      lastRetryAt: null,
      error: null,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.add(queueItem);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.info('[SyncQueue] Added item:', id, item.tag, item.type);
        resolve(id);
      };

      transaction.oncomplete = () => db.close();
    });
  }

  /**
   * Remove item from sync queue
   */
  async remove(id: string): Promise<void> {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.info('[SyncQueue] Removed item:', id);
        resolve();
      };

      transaction.oncomplete = () => db.close();
    });
  }

  /**
   * Get all items in sync queue
   */
  async getAll(): Promise<SyncQueueItem[]> {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      transaction.oncomplete = () => db.close();
    });
  }

  /**
   * Get items by tag
   */
  async getAllByTag(tag: string): Promise<SyncQueueItem[]> {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('tag');
      const request = index.getAll(tag);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      transaction.oncomplete = () => db.close();
    });
  }

  /**
   * Increment retry count and update error
   */
  async incrementRetry(id: string, error: string): Promise<void> {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      // Get existing item
      const getRequest = store.get(id);

      getRequest.onerror = () => reject(getRequest.error);
      getRequest.onsuccess = () => {
        const item = getRequest.result as SyncQueueItem;
        if (!item) {
          reject(new Error(`Item ${id} not found`));
          return;
        }

        // Update retry count and error
        item.retryCount++;
        item.lastRetryAt = Date.now();
        item.error = error;

        const putRequest = store.put(item);
        putRequest.onerror = () => reject(putRequest.error);
        putRequest.onsuccess = () => {
          console.info(
            '[SyncQueue] Incremented retry count for item:',
            id,
            'count:',
            item.retryCount
          );
          resolve();
        };
      };

      transaction.oncomplete = () => db.close();
    });
  }

  /**
   * Clear all items from sync queue
   */
  async clear(): Promise<void> {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.info('[SyncQueue] Cleared all items');
        resolve();
      };

      transaction.oncomplete = () => db.close();
    });
  }

  /**
   * Get total count of items
   */
  async getCount(): Promise<number> {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.count();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      transaction.oncomplete = () => db.close();
    });
  }

  /**
   * Get count of items by tag
   */
  async getCountByTag(tag: string): Promise<number> {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('tag');
      const request = index.count(tag);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      transaction.oncomplete = () => db.close();
    });
  }

  /**
   * Cleanup old failed items
   */
  async cleanup(options: { maxRetryCount: number; maxAgeDays: number }): Promise<number> {
    const items = await this.getAll();
    const now = Date.now();
    const maxAgeMs = options.maxAgeDays * 24 * 60 * 60 * 1000;

    let removedCount = 0;

    for (const item of items) {
      const age = now - item.timestamp;
      const shouldRemove = item.retryCount >= options.maxRetryCount || age > maxAgeMs;

      if (shouldRemove) {
        await this.remove(item.id);
        removedCount++;
      }
    }

    console.info('[SyncQueue] Cleaned up', removedCount, 'old items');
    return removedCount;
  }
}

// Export singleton instance
export const syncQueue = new SyncQueueManager();
