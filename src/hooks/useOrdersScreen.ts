import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { getCatalog, getDraft, saveCatalog, saveDraft } from '@/lib/offline/store';
import { useBill } from '@/hooks/useBill';
import { queries } from '@/lib/queries';
import { buildChips, buildSections, type CategoryFilter } from '@/lib/menu';
import { queryKeys } from '@/lib/queryKeys';
import type { OrdersInitialData } from '@/lib/server/loaders';

/** View-model for the Orders screen: tables, category chips, menu sections and the live bill. */
export function useOrdersScreen(initial: OrdersInitialData) {
  const { restaurant, user } = useAuth();
  const qc = useQueryClient();
  const categories = useQuery({ ...queries.categories(), initialData: initial.categories }).data;
  const menu = useQuery({ ...queries.menu(), initialData: initial.menu }).data;
  const tables = useQuery({ ...queries.tables(), initialData: initial.tables }).data;

  const [tableId, setTableId] = useState<number | null>(initial.tables[0]?.id ?? null);
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [catalogReady, setCatalogReady] = useState(false);
  const table = tables.find((t) => t.id === tableId) ?? tables[0];

  const bill = useBill({ table, currency: restaurant.currency, initialOrder: initial.order, initialOrders: initial.orders ?? [] });

  useEffect(() => {
    let cancelled = false;
    getCatalog(restaurant.id).then((cached) => {
      if (cancelled) return;
      if (cached) {
        qc.setQueryData(queryKeys.categories, cached.categories);
        qc.setQueryData(queryKeys.menu, cached.menu);
        qc.setQueryData(queryKeys.tables, cached.tables);
        if (navigator.onLine) {
          void qc.invalidateQueries({ queryKey: queryKeys.categories });
          void qc.invalidateQueries({ queryKey: queryKeys.menu });
          void qc.invalidateQueries({ queryKey: queryKeys.tables });
        }
      }
      setCatalogReady(true);
    }).catch((error) => {
      console.error('Unable to restore cached POS catalog:', error);
      if (!cancelled) setCatalogReady(true);
    });
    return () => { cancelled = true; };
  }, [restaurant.id, qc]);

  useEffect(() => {
    if (!catalogReady || !categories || !menu || !tables) return;
    saveCatalog({ restaurantId: restaurant.id, categories, menu, tables }).catch((error) => console.error('Unable to cache POS catalog:', error));
    (initial.orders ?? []).forEach((order) => {
      const tableId = order.table_id;
      if (tableId != null) getDraft(restaurant.id, user.id, tableId).then((draft) => {
        if (draft) return undefined;
        return saveDraft({ restaurantId: restaurant.id, userId: user.id, tableId, clientOrderId: order.client_order_id || `server-${order.id}`, order, syncPending: false });
      }).catch((error) => console.error('Unable to cache open bill:', error));
    });
  }, [catalogReady, restaurant.id, user.id, categories, menu, tables, initial.orders, qc]);

  const allSections = useMemo(() => buildSections(categories, menu, 'all'), [categories, menu]);
  const chips = useMemo(() => buildChips(allSections, menu.length), [allSections, menu.length]);
  const activeFilter = chips.some((c) => c.id === filter) ? filter : 'all';
  const sections = useMemo(
    () => (activeFilter === 'all' ? allSections : allSections.filter((s) => s.id === activeFilter)),
    [allSections, activeFilter]
  );

  const tableViews = useMemo(
    () => tables.map((t) => (t.id === table?.id && !bill.isLoading ? { ...t, item_count: bill.count } : t)),
    [tables, table?.id, bill.count, bill.isLoading]
  );

  return {
    currency: restaurant.currency,
    tables: tableViews,
    selectedTableId: table?.id ?? null,
    selectTable: setTableId,
    chips,
    filter: activeFilter,
    setFilter,
    sections,
    hasTables: tables.length > 0,
    hasMenu: menu.length > 0,
    bill
  };
}
