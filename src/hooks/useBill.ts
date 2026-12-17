import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/client';
import { queries } from '@/lib/queries';
import { queryKeys } from '@/lib/queryKeys';
import { applyDelta, countItems, pendingItems } from '@/lib/bill';
import { AppError, normalizeError } from '@/lib/errors';
import { formatAmount, tableLabel } from '@/lib/format';
import { useToast } from '@/hooks/useToast';
import { useAuth } from '@/hooks/useAuth';
import { deleteDraft, getDraft, makeClientId, nextActionTime, saveDraft, saveDraftAndEnqueue, type OfflineAction, type OfflineDraft } from '@/lib/offline/store';
import type { Bill, DiningTable, MenuItem, Order, PaymentMethod } from '@/types/api';

interface Args { table?: DiningTable; currency: string; initialOrder: Order | null; initialOrders?: Order[] }
const isOnline = () => typeof navigator === 'undefined' || navigator.onLine;
const canQueue = (error: unknown) => {
  if (!isOnline()) return true;
  const e = normalizeError(error);
  return e.code === 'NETWORK' || e.code === 'TIMEOUT' || [500, 502, 503, 504].includes(e.status);
};
const newLocalOrder = (table: DiningTable): Order => ({
  id: -Date.now(), table_id: table.id, bill_no: -Date.now(), status: 'open',
  subtotal: 0, total: 0, payment_method: null, items: [], table: { id: table.id, name: table.name }
});
const localClear = (order: Order): Order => {
  const items = order.items.filter((item) => item.sent_qty > 0).map((item) => ({ ...item, quantity: item.sent_qty }));
  const total = Math.round(items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0) * 100) / 100;
  return { ...order, items, subtotal: total, total };
};
const localSend = (order: Order): Order => ({
  ...order,
  items: order.items.map((item) => ({ ...item, sent_qty: item.quantity }))
});

/** Bill state is cached locally. Mutations become an ordered IndexedDB queue when the API is unreachable. */
export function useBill({ table, currency, initialOrder, initialOrders = [] }: Args) {
  const qc = useQueryClient();
  const toast = useToast();
  const { restaurant, user } = useAuth();
  const orderId = table?.open_order_id ?? null;
  const label = table ? tableLabel(table.name) : '';
  const [localDraft, setLocalDraft] = useState<OfflineDraft | null>(null);
  const draftRef = useRef<OfflineDraft | null>(null);
  const [hydratedTable, setHydratedTable] = useState<number | null>(null);
  const [receipt, setReceipt] = useState<Bill | null>(null);

  const orderQuery = useQuery({
    ...queries.order(orderId ?? 0),
    enabled: orderId !== null,
    initialData: initialOrders.find((item) => item.id === orderId) ?? (initialOrder && initialOrder.id === orderId ? initialOrder : undefined)
  });
  const serverOrder = orderId !== null && orderQuery.data?.status === 'open' ? orderQuery.data : null;
  const serverOrderClosed = orderId !== null && !!orderQuery.data && orderQuery.data.status !== 'open' && orderQuery.isFetchedAfterMount && !orderQuery.isRefetchError;

  useEffect(() => {
    if (!table || hydratedTable !== table.id || !localDraft || !isOnline() || orderId === null || orderQuery.isFetching || orderQuery.isFetchedAfterMount) return;
    void orderQuery.refetch();
  }, [table?.id, hydratedTable, localDraft, orderId, orderQuery.isFetching, orderQuery.isFetchedAfterMount, orderQuery.refetch]);

  useEffect(() => {
    let cancelled = false;
    draftRef.current = null;
    setLocalDraft(null);
    setHydratedTable(null);
    if (!table) return;
    const restore = () => getDraft(restaurant.id, user.id, table.id).then((draft) => {
      if (cancelled) return;
      draftRef.current = draft;
      setLocalDraft(draft);
      if (draft) {
        qc.setQueryData<DiningTable[]>(queryKeys.tables, (old) => old?.map((item) => item.id === table.id ? {
          ...item,
          status: draft.order.status === 'open' ? 'occupied' : 'free',
          open_order_id: draft.order.status === 'open' && draft.order.id > 0 ? draft.order.id : null,
          item_count: draft.order.status === 'open' ? draft.order.items.reduce((sum, line) => sum + line.quantity, 0) : 0,
          total: draft.order.status === 'open' ? draft.order.total : 0
        } : item));
      }
      setHydratedTable(table.id);
    }).catch((error) => {
      console.error('Unable to restore offline bill:', error);
      if (!cancelled) setHydratedTable(table.id);
    });
    void restore();
    const onSynced = () => { void restore(); };
    window.addEventListener('pos-offline-synced', onSynced);
    return () => { cancelled = true; window.removeEventListener('pos-offline-synced', onSynced); };
  }, [restaurant.id, user.id, table?.id, qc]);

  useEffect(() => {
    const existingDraft = localDraft && localDraft.tableId === table?.id && localDraft.userId === user.id && localDraft.restaurantId === restaurant.id ? localDraft : null;
    if (!table || hydratedTable !== table.id || !serverOrder) return;
    if (existingDraft && (!isOnline() || existingDraft.syncPending || orderQuery.isRefetchError || !orderQuery.isFetchedAfterMount)) return;
    const clientOrderId = serverOrder.client_order_id || `server-${serverOrder.id}`;
    const draft: Omit<OfflineDraft, 'key' | 'updatedAt'> = {
      restaurantId: restaurant.id, userId: user.id, tableId: table.id, clientOrderId,
      order: serverOrder, syncPending: false
    };
    saveDraft(draft).then((saved) => {
      draftRef.current = saved;
      setLocalDraft(saved);
    }).catch((error) => console.error('Unable to cache current bill:', error));
  }, [restaurant.id, user.id, table?.id, hydratedTable, serverOrder, localDraft, orderQuery.isRefetchError, orderQuery.isFetchedAfterMount]);

  const tableDraft = localDraft && localDraft.tableId === table?.id && localDraft.userId === user.id && localDraft.restaurantId === restaurant.id ? localDraft : null;
  const preferLocalDraft = !!tableDraft && (!isOnline() || tableDraft.syncPending || orderQuery.isRefetchError || (orderId !== null && !orderQuery.isFetchedAfterMount));
  const order = serverOrderClosed && !tableDraft?.syncPending ? null : preferLocalDraft
    ? (tableDraft?.order.status === 'open' ? tableDraft.order : null)
    : serverOrder ?? (tableDraft?.order.status === 'open' ? tableDraft.order : null);

  useEffect(() => {
    if (!serverOrderClosed || !table || !tableDraft || tableDraft.syncPending) return;
    deleteDraft(restaurant.id, user.id, table.id).catch(() => undefined);
    if (draftRef.current?.clientOrderId === tableDraft.clientOrderId) {
      draftRef.current = null;
      setLocalDraft(null);
    }
  }, [serverOrderClosed, restaurant.id, user.id, table?.id, tableDraft?.clientOrderId, tableDraft?.syncPending]);

  // Reconcile a previously cached server bill if another terminal may have closed it.
  useEffect(() => {
    if (!table || !tableDraft || tableDraft.syncPending || tableDraft.order.id <= 0 || !isOnline()) return;
    if (table.open_order_id === tableDraft.order.id) return;
    let cancelled = false;
    api.orders.get(tableDraft.order.id).then(async (fresh) => {
      if (cancelled || draftRef.current?.syncPending || draftRef.current?.updatedAt !== tableDraft.updatedAt) return;
      if (fresh.status !== 'open') {
        await deleteDraft(restaurant.id, user.id, table.id).catch(() => undefined);
        if (draftRef.current?.clientOrderId === tableDraft.clientOrderId) {
          draftRef.current = null;
          setLocalDraft(null);
        }
        return;
      }
      const saved = await saveDraft({ restaurantId: restaurant.id, userId: user.id, tableId: table.id, clientOrderId: tableDraft.clientOrderId, order: fresh, syncPending: false });
      if (cancelled) return;
      draftRef.current = saved;
      setLocalDraft(saved);
    }).catch(() => { /* Preserve the local snapshot if the API is unreachable. */ });
    return () => { cancelled = true; };
  }, [restaurant.id, user.id, table?.id, table?.open_order_id, tableDraft?.clientOrderId, tableDraft?.order.id, tableDraft?.syncPending]);

  const updateTableCache = (updated: Order) => {
    if (updated.table_id == null) return;
    qc.setQueryData<DiningTable[]>(queryKeys.tables, (old) => old?.map((item) => item.id === updated.table_id ? {
      ...item,
      status: updated.status === 'paid' ? 'free' : 'occupied',
      open_order_id: updated.status === 'paid' ? null : (updated.id > 0 ? updated.id : item.open_order_id),
      item_count: updated.items.reduce((sum, line) => sum + line.quantity, 0),
      total: updated.total
    } : item));
  };
  const refreshTables = () => {
    if (isOnline()) qc.invalidateQueries({ queryKey: queryKeys.tables });
  };
  const requireOrder = async (): Promise<Order> => {
    const latestDraft = draftRef.current && draftRef.current.tableId === table?.id && draftRef.current.userId === user.id && draftRef.current.restaurantId === restaurant.id ? draftRef.current : null;
    const current = latestDraft?.syncPending
      ? (latestDraft.order.status === 'open' ? latestDraft.order : null)
      : (order ?? (latestDraft?.order.status === 'open' ? latestDraft.order : null));
    if (current) return current;
    // A server bill can be present in the page's initial payload even if the
    // IndexedDB write has not completed before the network drops.
    const cached = orderId !== null
      ? (qc.getQueryData<Order>(queryKeys.order(orderId)) ?? initialOrders.find((item) => item.id === orderId) ?? (initialOrder?.id === orderId ? initialOrder : null))
      : null;
    if (cached?.status === 'open') {
      const id = cached.client_order_id || `server-${cached.id}`;
      await persistDraft(cached, id, false);
      return cached;
    }
    return ensureOrder();
  };

  const persistDraft = async (next: Order, clientOrderId: string, syncPending: boolean) => {
    if (!table) throw new AppError('Select a table first.', { code: 'VALIDATION' });
    const saved = await saveDraft({ restaurantId: restaurant.id, userId: user.id, tableId: table.id, clientOrderId, order: next, syncPending, openActionQueued: false });
    draftRef.current = saved;
    setLocalDraft(saved);
    return next;
  };

  const persistOffline = async (next: Order, clientOrderId: string, action: OfflineAction | OfflineAction[]) => {
    if (!table) throw new AppError('Select a table first.', { code: 'VALIDATION' });
    const actionList = Array.isArray(action) ? action : [action];
    const saved = await saveDraftAndEnqueue({ restaurantId: restaurant.id, userId: user.id, tableId: table.id, clientOrderId, order: next, syncPending: true, openActionQueued: actionList.some((item) => item.type === 'open') || draftRef.current?.openActionQueued }, actionList);
    draftRef.current = saved;
    setLocalDraft(saved);
    return next;
  };

  const ensureOrder = async (): Promise<Order> => {
    if (!table) throw new AppError('Select a table first.', { code: 'VALIDATION' });

    // A staff member can tap a dish immediately after selecting a table. The
    // table's IndexedDB restore effect may still be running, so read the draft
    // here as well instead of treating that short race as a missing bill.
    let draft = draftRef.current;
    const draftMatchesTable = (value: OfflineDraft | null | undefined) =>
      !!value && value.tableId === table.id && value.userId === user.id && value.restaurantId === restaurant.id;

    if (!draftMatchesTable(draft)) {
      draft = await getDraft(restaurant.id, user.id, table.id);
      if (draft) {
        draftRef.current = draft;
        setLocalDraft(draft);
      }
    }

    if (draftMatchesTable(draft) && draft!.order.status === 'open') return draft!.order;

    const previousPaymentPending = !!draftMatchesTable(draft) && !!draft!.syncPending && draft!.order.status === 'paid';

    // Reuse the server bill snapshot already loaded on this device. This is
    // important when the connection drops before the IndexedDB cache write
    // finishes for an occupied table.
    const cachedServerOrder = orderId !== null
      ? (qc.getQueryData<Order>(queryKeys.order(orderId)) ?? initialOrders.find((item) => item.id === orderId) ?? (initialOrder?.id === orderId ? initialOrder : null))
      : null;
    const availableServerOrder = serverOrder ?? (cachedServerOrder?.status === 'open' ? cachedServerOrder : null);

    if (!previousPaymentPending && availableServerOrder) {
      const clientOrderId = availableServerOrder.client_order_id || `server-${availableServerOrder.id}`;
      await persistDraft(availableServerOrder, clientOrderId, false);
      return availableServerOrder;
    }

    if (orderId !== null && !previousPaymentPending) {
      if (!isOnline()) throw new AppError('This table already has an open bill, but its bill details were not cached on this device. Reconnect and open this bill once before using it offline.', { code: 'NETWORK' });
      try {
        const fresh = await api.orders.get(orderId);
        await persistDraft(fresh, fresh.client_order_id || `server-${fresh.id}`, false);
        return fresh;
      } catch (error) {
        if (canQueue(error)) throw new AppError('The internet connection was lost and this table bill is not available in the local cache. Reconnect once to load the existing bill; new/free tables can still be billed offline.', { code: 'NETWORK' });
        throw error;
      }
    }

    const clientOrderId = makeClientId();
    if (isOnline() && !previousPaymentPending) {
      try {
        const opened = await api.orders.open(table.id, clientOrderId);
        await persistDraft(opened, clientOrderId, false);
        qc.setQueryData(queryKeys.order(opened.id), opened);
        return opened;
      } catch (error) {
        if (!canQueue(error)) throw error;
      }
    }

    const local = newLocalOrder(table);
    await persistDraft(local, clientOrderId, false);
    return local;
  };

  const change = useMutation({
    networkMode: 'always',
    mutationKey: queryKeys.billChange(table?.id),
    scope: { id: `bill-${table?.id ?? 0}` },
    mutationFn: async ({ dish, delta }: { dish: MenuItem; delta: number }) => {
      const current = await ensureOrder();
      const clientOrderId = draftRef.current?.clientOrderId || current.client_order_id || `server-${current.id}`;
      const actionId = makeClientId();
      if (current.id < 0 || !isOnline()) {
        const next = applyDelta(current, { id: dish.id, name: dish.name, price: dish.price }, delta);
        const actions: OfflineAction[] = [];
        if (current.id < 0 && !draftRef.current?.openActionQueued) actions.push({ id: makeClientId(), restaurantId: restaurant.id, userId: user.id, type: 'open', createdAt: nextActionTime(), table_id: table!.id, client_order_id: clientOrderId });
        actions.push({ id: actionId, restaurantId: restaurant.id, userId: user.id, type: 'add_item', createdAt: nextActionTime(), ...(current.id > 0 ? { order_id: current.id } : { client_order_id: clientOrderId }), menu_item_id: dish.id, snapshot_name: dish.name, snapshot_unit_price: dish.price, quantity: delta });
        return persistOffline(next, clientOrderId, actions);
      }
      try {
        const updated = await api.orders.addItem(current.id, dish.id, delta, actionId);
        await persistDraft(updated, clientOrderId, false);
        return updated;
      } catch (error) {
        if (!canQueue(error)) throw error;
        const next = applyDelta(current, { id: dish.id, name: dish.name, price: dish.price }, delta);
        const actions: OfflineAction[] = [];
        if (current.id < 0 && !draftRef.current?.openActionQueued) actions.push({ id: makeClientId(), restaurantId: restaurant.id, userId: user.id, type: 'open', createdAt: nextActionTime(), table_id: table!.id, client_order_id: clientOrderId });
        actions.push({ id: actionId, restaurantId: restaurant.id, userId: user.id, type: 'add_item', createdAt: nextActionTime(), order_id: current.id, menu_item_id: dish.id, snapshot_name: dish.name, snapshot_unit_price: dish.price, quantity: delta });
        return persistOffline(next, clientOrderId, actions);
      }
    },
    onMutate: async ({ dish, delta }) => {
      if (!order || order.id <= 0) return { orderId: null as number | null };
      await qc.cancelQueries({ queryKey: queryKeys.order(order.id) });
      qc.setQueryData<Order>(queryKeys.order(order.id), (current) => current
        ? applyDelta(current, { id: dish.id, name: dish.name, price: dish.price }, delta)
        : current);
      return { orderId: order.id };
    },
    onSuccess: (updated) => {
      if (updated.id > 0) qc.setQueryData(queryKeys.order(updated.id), updated);
      updateTableCache(updated);
      refreshTables();
    },
    onError: (error, _variables, context) => {
      if (context?.orderId) void qc.invalidateQueries({ queryKey: queryKeys.order(context.orderId) });
      toast.error(normalizeError(error).message);
    }
  });

  const clear = useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      const current = await requireOrder();
      const clientOrderId = draftRef.current?.clientOrderId || current.client_order_id || `server-${current.id}`;
      const actionId = makeClientId();
      if (current.id < 0 || !isOnline()) {
        const next = localClear(current);
        return persistOffline(next, clientOrderId, { id: actionId, restaurantId: restaurant.id, userId: user.id, type: 'clear_unsent', createdAt: nextActionTime(), ...(current.id > 0 ? { order_id: current.id } : { client_order_id: clientOrderId }) });
      }
      try {
        const next = await api.orders.clearUnsent(current.id, actionId);
        return persistDraft(next, clientOrderId, false);
      } catch (error) {
        if (!canQueue(error)) throw error;
        const next = localClear(current);
        return persistOffline(next, clientOrderId, { id: actionId, restaurantId: restaurant.id, userId: user.id, type: 'clear_unsent', createdAt: nextActionTime(), order_id: current.id });
      }
    },
    onSuccess: (updated) => { if (updated.id > 0) qc.setQueryData(queryKeys.order(updated.id), updated); updateTableCache(updated); refreshTables(); toast.success('Unsent items cleared'); },
    onError: (error) => toast.error(normalizeError(error).message)
  });

  const send = useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      const current = await requireOrder();
      const clientOrderId = draftRef.current?.clientOrderId || current.client_order_id || `server-${current.id}`;
      const actionId = makeClientId();
      const occurredAt = new Date().toISOString();
      if (current.id < 0 || !isOnline()) {
        const next = localSend(current);
        return persistOffline(next, clientOrderId, { id: actionId, restaurantId: restaurant.id, userId: user.id, type: 'send_to_kitchen', createdAt: nextActionTime(), occurred_at: occurredAt, ...(current.id > 0 ? { order_id: current.id } : { client_order_id: clientOrderId }) });
      }
      try {
        const result = await api.orders.sendToKitchen(current.id, actionId, occurredAt);
        return persistDraft(result.order, clientOrderId, false);
      } catch (error) {
        if (!canQueue(error)) throw error;
        const next = localSend(current);
        return persistOffline(next, clientOrderId, { id: actionId, restaurantId: restaurant.id, userId: user.id, type: 'send_to_kitchen', createdAt: nextActionTime(), occurred_at: occurredAt, order_id: current.id });
      }
    },
    onSuccess: (updated) => {
      if (updated.id > 0) qc.setQueryData(queryKeys.order(updated.id), updated);
      updateTableCache(updated);
      if (isOnline()) qc.invalidateQueries({ queryKey: queryKeys.tickets });
      refreshTables();
      toast.success(`Sent to kitchen · ${label}${draftRef.current?.syncPending ? ' · waiting to sync' : ''}`);
    },
    onError: (error) => toast.error(normalizeError(error).message)
  });

  const buildLocalBill = (current: Order): Bill => ({
    bill_no: current.bill_no, offline_copy: true,
    date: new Date().toISOString(), status: current.status, table: table?.name ?? null,
    restaurant: { name: restaurant.name, address: restaurant.address, phone: restaurant.phone, currency: restaurant.currency, location: restaurant.location, gst_number: restaurant.gst_number, receipt_footer: restaurant.receipt_footer, receipt_paper_width: restaurant.receipt_paper_width },
    items: current.items.map((item) => ({ name: item.name, quantity: item.quantity, unit_price: item.unit_price, amount: Math.round(item.unit_price * item.quantity * 100) / 100 })),
    total: current.total
  });

  const print = useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      const current = await requireOrder();
      const clientOrderId = draftRef.current?.clientOrderId || current.client_order_id || `server-${current.id}`;
      const actionId = makeClientId();
      const occurredAt = new Date().toISOString();
      if (current.id < 0 || !isOnline()) {
        const bill = buildLocalBill(current);
        await persistOffline(current, clientOrderId, { id: actionId, restaurantId: restaurant.id, userId: user.id, type: 'print', createdAt: nextActionTime(), occurred_at: occurredAt, ...(current.id > 0 ? { order_id: current.id } : { client_order_id: clientOrderId }) });
        return bill;
      }
      try {
        return await api.orders.print(current.id, actionId, occurredAt);
      } catch (error) {
        if (!canQueue(error)) throw error;
        await persistOffline(current, clientOrderId, { id: actionId, restaurantId: restaurant.id, userId: user.id, type: 'print', createdAt: nextActionTime(), occurred_at: occurredAt, order_id: current.id });
        return buildLocalBill(current);
      }
    },
    onSuccess: (bill) => { void import('@/lib/print/receiptPrinter').then(({ printReceipt }) => printReceipt(bill)).catch((error) => toast.error(error instanceof Error ? error.message : 'Unable to open printer dialog.')); toast.success('Opening receipt print dialog…'); },
    onError: (error) => toast.error(normalizeError(error).message)
  });

  const pay = useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      const current = await requireOrder();
      const clientOrderId = draftRef.current?.clientOrderId || current.client_order_id || `server-${current.id}`;
      const actionId = makeClientId();
      const occurredAt = new Date().toISOString();
      const method: PaymentMethod = 'cash';
      if (current.id < 0 || !isOnline()) {
        const paid: Order = { ...current, status: 'paid', payment_method: method };
        return persistOffline(paid, clientOrderId, { id: actionId, restaurantId: restaurant.id, userId: user.id, type: 'pay', createdAt: nextActionTime(), occurred_at: occurredAt, ...(current.id > 0 ? { order_id: current.id } : { client_order_id: clientOrderId }), payment_method: method });
      }
      try {
        const paid = await api.orders.pay(current.id, method, actionId, occurredAt);
        await deleteDraft(restaurant.id, user.id, table!.id).catch(() => undefined);
        draftRef.current = null;
        setLocalDraft(null);
        return paid;
      } catch (error) {
        if (!canQueue(error)) throw error;
        const paid: Order = { ...current, status: 'paid', payment_method: method };
        return persistOffline(paid, clientOrderId, { id: actionId, restaurantId: restaurant.id, userId: user.id, type: 'pay', createdAt: nextActionTime(), occurred_at: occurredAt, order_id: current.id, payment_method: method });
      }
    },
    onSuccess: (paid) => {
      qc.setQueryData<DiningTable[]>(queryKeys.tables, (old) => old?.map((t) =>
        t.id === paid.table_id ? { ...t, open_order_id: null, item_count: 0, total: 0, status: 'free' } : t
      ));
      if (paid.id > 0) qc.removeQueries({ queryKey: queryKeys.order(paid.id) });
      refreshTables();
      toast.success(`Paid ${formatAmount(paid.total, currency)} · ${label} is free${draftRef.current?.syncPending ? ' · payment waiting to sync' : ''}`);
    },
    onError: (error) => toast.error(normalizeError(error).message)
  });

  const adjust = useCallback((dish: MenuItem, delta: number) => {
    if (delta > 0 && !dish.is_available) { toast.error(`${dish.name} is sold out`); return; }
    change.mutate({ dish, delta });
  }, [change, toast]);

  const qtyByDish = useMemo(() => {
    const map = new Map<number, number>();
    order?.items.forEach((item) => { if (item.menu_item_id != null) map.set(item.menu_item_id, item.quantity); });
    return map;
  }, [order?.items]);

  return {
    order,
    lines: order?.items ?? [],
    count: countItems(order),
    pending: pendingItems(order),
    total: order?.total ?? 0,
    qtyByDish,
    lineCount: order?.items.length ?? 0,
    subtitle: `${label}${order && order.items.length ? (pendingItems(order) ? ` · ${pendingItems(order)} not sent yet` : ' · all sent to kitchen') : ''}${order?.id && order.id < 0 ? ' · offline/local bill' : ''}`,
    isLoading: orderId !== null && orderQuery.isLoading && !localDraft,
    busy: clear.isPending || send.isPending || print.isPending || pay.isPending || change.isPending,
    label,
    adjust,
    clear: () => clear.mutate(),
    send: () => send.mutate(),
    print: () => print.mutate(),
    pay: () => pay.mutate(),
    receipt,
    closeReceipt: () => setReceipt(null)
  };
}
