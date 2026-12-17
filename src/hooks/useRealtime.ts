import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { createSocket } from '@/lib/socket';
import { tokenStore } from '@/lib/auth/tokenStore';
import { queryKeys } from '@/lib/queryKeys';
import { playDing } from '@/lib/sound';
import type { Order } from '@/types/api';

/** Live updates from the API (Socket.IO). Keeps React Query caches in sync and reports connection state. */
export function useRealtime() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [connected, setConnected] = useState(true); // optimistic until the socket reports a failure
  const hasConnectedBefore = useRef(false);

  useEffect(() => {
    const token = tokenStore.get();
    if (!token) return;
    const socket = createSocket(token);
    const kitchenRole = user.role !== 'cashier';

    socket.on('connect', () => {
      setConnected(true);
      if (hasConnectedBefore.current) qc.invalidateQueries(); // resync anything missed while offline
      hasConnectedBefore.current = true;
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setConnected(false));

    socket.on('ticket:new', () => {
      qc.invalidateQueries({ queryKey: queryKeys.tickets });
      qc.invalidateQueries({ queryKey: queryKeys.dashboardSummary });
      if (kitchenRole) playDing();
    });
    socket.on('ticket:updated', () => {
      qc.invalidateQueries({ queryKey: queryKeys.tickets });
      qc.invalidateQueries({ queryKey: queryKeys.dashboardSummary });
    });
    socket.on('table:updated', () => {
      qc.invalidateQueries({ queryKey: queryKeys.tables });
      qc.invalidateQueries({ queryKey: queryKeys.dashboardSummary });
    });
    socket.on('order:updated', (order: Order) => {
      // Do not overwrite optimistic updates that are still in flight on this device.
      if (qc.isMutating({ mutationKey: queryKeys.billChange(order.table_id ?? undefined) }) > 0) return;
      if (order.status === 'open') qc.setQueryData(queryKeys.order(order.id), order);
      else qc.removeQueries({ queryKey: queryKeys.order(order.id) });
      qc.invalidateQueries({ queryKey: queryKeys.tables });
      qc.invalidateQueries({ queryKey: queryKeys.dashboardSummary });
    });

    return () => { socket.removeAllListeners(); socket.disconnect(); };
  }, [qc, user.role]);

  return { connected };
}
