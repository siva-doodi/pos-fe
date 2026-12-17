import type { Category, DiningTable, MenuItem, Order } from '@/types/api';

const DB_NAME = 'restaurant-pos-offline';
const DB_VERSION = 1;
type ActionType = 'open' | 'add_item' | 'clear_unsent' | 'send_to_kitchen' | 'print' | 'pay';
export interface OfflineAction {
  id: string;
  restaurantId: number;
  userId: number;
  type: ActionType;
  createdAt: number;
  occurred_at?: string;
  table_id?: number;
  order_id?: number;
  client_order_id?: string;
  menu_item_id?: number;
  snapshot_name?: string;
  snapshot_unit_price?: number;
  quantity?: number;
  payment_method?: 'cash' | 'card' | 'upi';
}
export interface OfflineDraft {
  key: string;
  restaurantId: number;
  userId: number;
  tableId: number;
  clientOrderId: string;
  order: Order;
  syncPending: boolean;
  openActionQueued?: boolean;
  updatedAt: number;
}
export interface OfflineCatalog {
  key: string;
  restaurantId: number;
  categories: Category[];
  menu: MenuItem[];
  tables: DiningTable[];
  savedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;
const available = () => typeof window !== 'undefined' && 'indexedDB' in window;

function openDb(): Promise<IDBDatabase> {
  if (!available()) return Promise.reject(new Error('IndexedDB is not available in this browser.'));
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('actions')) db.createObjectStore('actions', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('drafts')) db.createObjectStore('drafts', { keyPath: 'key' });
      if (!db.objectStoreNames.contains('catalogs')) db.createObjectStore('catalogs', { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => { dbPromise = null; reject(request.error ?? new Error('Unable to open offline storage.')); };
    request.onblocked = () => { dbPromise = null; reject(new Error('Offline storage upgrade is blocked by another tab.')); };
  });
  return dbPromise;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Offline storage request failed.'));
  });
}
function key(restaurantId: number, userId: number, tableId: number) { return `${restaurantId}:${userId}:${tableId}`; }

function transactionDone(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Offline storage transaction failed.'));
    tx.onabort = () => reject(tx.error ?? new Error('Offline storage transaction was cancelled.'));
  });
}


export async function saveCatalog(value: Omit<OfflineCatalog, 'key' | 'savedAt'>) {
  const db = await openDb();
  const row: OfflineCatalog = { ...value, key: String(value.restaurantId), savedAt: Date.now() };
  const tx = db.transaction('catalogs', 'readwrite');
  const done = transactionDone(tx);
  tx.objectStore('catalogs').put(row);
  await done;
}
export async function getCatalog(restaurantId: number) {
  const db = await openDb();
  return (await requestResult<OfflineCatalog | undefined>(db.transaction('catalogs').objectStore('catalogs').get(String(restaurantId)))) ?? null;
}
export async function saveDraft(value: Omit<OfflineDraft, 'key' | 'updatedAt'>) {
  const db = await openDb();
  const row: OfflineDraft = { ...value, key: key(value.restaurantId, value.userId, value.tableId), updatedAt: Date.now() };
  const tx = db.transaction('drafts', 'readwrite');
  const done = transactionDone(tx);
  tx.objectStore('drafts').put(row);
  await done;
  return row;
}

export async function saveDraftAndEnqueue(value: Omit<OfflineDraft, 'key' | 'updatedAt'>, action: OfflineAction | OfflineAction[]) {
  const db = await openDb();
  const actions = Array.isArray(action) ? action : [action];
  const row: OfflineDraft = { ...value, openActionQueued: actions.some((item) => item.type === 'open') || value.openActionQueued, key: key(value.restaurantId, value.userId, value.tableId), updatedAt: Date.now() };
  const tx = db.transaction(['drafts', 'actions'], 'readwrite');
  tx.objectStore('drafts').put(row);
  actions.forEach((item) => tx.objectStore('actions').put(item));
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Unable to save offline POS action.'));
    tx.onabort = () => reject(tx.error ?? new Error('Offline POS action was cancelled.'));
  });
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('pos-offline-queue-updated'));
  return row;
}

export async function getDraft(restaurantId: number, userId: number, tableId: number) {
  const db = await openDb();
  return (await requestResult<OfflineDraft | undefined>(db.transaction('drafts').objectStore('drafts').get(key(restaurantId, userId, tableId)))) ?? null;
}
export async function getDrafts(restaurantId: number, userId: number) {
  const db = await openDb();
  const all = await requestResult<OfflineDraft[]>(db.transaction('drafts').objectStore('drafts').getAll());
  return all.filter((row) => row.restaurantId === restaurantId && row.userId === userId);
}
export async function deleteDraft(restaurantId: number, userId: number, tableId: number) {
  const db = await openDb();
  const tx = db.transaction('drafts', 'readwrite');
  const done = transactionDone(tx);
  tx.objectStore('drafts').delete(key(restaurantId, userId, tableId));
  await done;
}
export async function getPendingActions(restaurantId: number, userId: number) {
  const db = await openDb();
  const all = await requestResult<OfflineAction[]>(db.transaction('actions').objectStore('actions').getAll());
  return all.filter((row) => row.restaurantId === restaurantId && row.userId === userId).sort((a, b) => a.createdAt - b.createdAt);
}
export async function deleteActions(ids: string[]) {
  if (!ids.length) return;
  const db = await openDb();
  const tx = db.transaction('actions', 'readwrite');
  const store = tx.objectStore('actions');
  ids.forEach((id) => store.delete(id));
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Unable to clear synced offline actions.'));
    tx.onabort = () => reject(tx.error ?? new Error('Offline queue update was cancelled.'));
  });
}

let lastActionTime = 0;
export function nextActionTime() {
  lastActionTime = Math.max(Date.now() * 1000, lastActionTime + 1);
  return lastActionTime;
}

export function makeClientId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `pos-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
