import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/client';
import { useAuth } from '@/hooks/useAuth';
import { deleteActions, deleteDraft, getDrafts, getPendingActions, saveDraft } from '@/lib/offline/store';
import { queryKeys } from '@/lib/queryKeys';
import { normalizeError } from '@/lib/errors';
import { env } from '@/lib/env';

export function useOfflineSync() {
  const { restaurant, user } = useAuth();
  const qc = useQueryClient();
  const [online, setOnline] = useState(false);
  const probeRunning = useRef(false);

  const checkConnection = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.onLine) { setOnline(false); return false; }
    if (probeRunning.current) return online;
    probeRunning.current = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3500);
    try {
      const healthUrl = `${env.apiUrl.replace(/\/api$/, '')}/health`;
      const response = await fetch(healthUrl, { method: 'GET', cache: 'no-store', mode: 'cors', signal: controller.signal });
      const reachable = response.ok;
      setOnline(reachable);
      return reachable;
    } catch { setOnline(false); return false; }
    finally { window.clearTimeout(timeout); probeRunning.current = false; }
  }, [online]);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const blocked = useRef(false);
  const running = useRef(false);

  const refreshCount = useCallback(async () => {
    try {
      const actions = await getPendingActions(restaurant.id, user.id);
      setPendingCount(actions.length);
      return actions;
    } catch (error) {
      console.error('Unable to read offline POS queue:', error);
      return [];
    }
  }, [restaurant.id, user.id]);

  const syncNow = useCallback(async (force = false) => {
    if (typeof navigator === 'undefined' || !navigator.onLine || running.current || (blocked.current && !force)) return;
    if (!(await checkConnection())) return;
    if (force) blocked.current = false;
    running.current = true;
    setSyncing(true);
    setSyncError(false);
    setSyncMessage('');
    try {
      let actions = await refreshCount();
      while (actions.length) {
        const batch = actions.slice(0, 200);
        const payload = batch.map(({ id, type, occurred_at, table_id, order_id, client_order_id, menu_item_id, snapshot_name, snapshot_unit_price, quantity, payment_method }) => ({
          id, type, occurred_at, table_id, order_id, client_order_id, menu_item_id, snapshot_name, snapshot_unit_price, quantity, payment_method
        }));
        const result = await api.orders.syncOffline(payload);
        await deleteActions(result.synced_action_ids);
        if (result.orders?.length) {
          result.orders.forEach((item) => { void qc.invalidateQueries({ queryKey: queryKeys.order(item.id) }); });
          const draftsForRestaurant = await getDrafts(restaurant.id, user.id);
          for (const draft of draftsForRestaurant) {
            const syncedOrder = result.orders.find((item) => item.id === draft.order.id || (item.client_order_id && item.client_order_id === draft.clientOrderId));
            if (!syncedOrder) continue;
            if (syncedOrder.status === 'paid') {
              await deleteDraft(restaurant.id, user.id, draft.tableId);
            } else {
              const freshOrder = await api.orders.get(syncedOrder.id).catch(() => null);
              const updatedOrder = freshOrder ?? { ...draft.order, id: syncedOrder.id, bill_no: syncedOrder.bill_no, client_order_id: syncedOrder.client_order_id };
              qc.setQueryData(queryKeys.order(syncedOrder.id), updatedOrder);
              await saveDraft({
                restaurantId: draft.restaurantId, userId: draft.userId, tableId: draft.tableId, clientOrderId: draft.clientOrderId,
                order: updatedOrder, syncPending: false, openActionQueued: false
              });
            }
          }
        }
        actions = await refreshCount();
      }

      const drafts = await getDrafts(restaurant.id, user.id);
      for (const draft of drafts) {
        if (draft.order.status === 'paid') await deleteDraft(restaurant.id, user.id, draft.tableId);
        else if (draft.syncPending) {
          await saveDraft({
            restaurantId: draft.restaurantId, userId: draft.userId, tableId: draft.tableId,
            clientOrderId: draft.clientOrderId, order: draft.order, syncPending: false
          });
        }
      }
      qc.invalidateQueries({ queryKey: queryKeys.tables });
      qc.invalidateQueries({ queryKey: queryKeys.tickets });
      qc.invalidateQueries({ queryKey: queryKeys.dashboardSummary });
      await refreshCount();
      window.dispatchEvent(new Event('pos-offline-synced'));
    } catch (error) {
      const normalized = normalizeError(error);
      setSyncError(true);
      setSyncMessage(normalized.message);
      const transientDuplicate = /duplicate|unique constraint/i.test(normalized.message);
      if ((normalized.code === 'CONFLICT' && !transientDuplicate) || normalized.code === 'VALIDATION' || normalized.code === 'NOT_FOUND') blocked.current = true;
      console.warn('POS offline sync is pending:', error);
      await refreshCount();
    } finally {
      running.current = false;
      setSyncing(false);
    }
  }, [restaurant.id, user.id, refreshCount, qc, checkConnection]);

  useEffect(() => {
    const onOnline = () => { void checkConnection().then((reachable) => { if (reachable) void syncNow(); }); };
    const onOffline = () => setOnline(false);
    const onQueueUpdated = () => { void refreshCount().then(() => { if (navigator.onLine) void syncNow(); }); };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('pos-offline-queue-updated', onQueueUpdated);
    void checkConnection().then((reachable) => { if (reachable) void syncNow(); });
    const interval = window.setInterval(() => {
      void checkConnection().then((reachable) => { if (reachable) void syncNow(); });
    }, 8000);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('pos-offline-queue-updated', onQueueUpdated);
      window.clearInterval(interval);
    };
  }, [refreshCount, syncNow, checkConnection]);

  return { online, pendingCount, syncing, syncError, syncMessage, syncNow };
}
