import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/client';
import { queries } from '@/lib/queries';
import { queryKeys } from '@/lib/queryKeys';
import { LATE_TICKET_MS } from '@/lib/constants';
import { formatElapsed } from '@/lib/format';
import { useNow } from '@/hooks/useNow';
import type { KitchenTicket, TicketStatus } from '@/types/api';

const ACTION_LABEL: Record<TicketStatus, string> = { new: 'Start cooking', cooking: 'Mark ready', ready: 'Served, clear', done: 'Done' };

export function useKitchenBoard(initial: KitchenTicket[]) {
  const qc = useQueryClient();
  const now = useNow(1000);
  const query = useQuery({ ...queries.tickets(), initialData: initial, refetchInterval: 30_000 }); // poll is a fallback for missed socket events

  const advance = useMutation({
    mutationFn: (id: number) => api.kitchen.advance(id),
    onSuccess: (ticket) => {
      qc.setQueryData<KitchenTicket[]>(queryKeys.tickets, (old = []) =>
        old.flatMap((t) => (t.id !== ticket.id ? [t] : ticket.status === 'done' ? [] : [{ ...t, ...ticket }])));
    }
  });

  const tickets = useMemo(() => query.data.map((t) => {
    const elapsed = now === null ? 0 : now - new Date(t.sent_at).getTime();
    return { ...t, timer: formatElapsed(elapsed), late: elapsed > LATE_TICKET_MS, action: ACTION_LABEL[t.status] };
  }), [query.data, now]);

  return { tickets, advance: (id: number) => advance.mutate(id), advancingId: advance.isPending ? advance.variables ?? null : null };
}
