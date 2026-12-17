import { queryOptions } from '@tanstack/react-query';
import { api } from '@/services/client';
import { queryKeys } from '@/lib/queryKeys';

export const queries = {
  categories: () => queryOptions({ queryKey: queryKeys.categories, queryFn: api.menu.categories }),
  menu: () => queryOptions({ queryKey: queryKeys.menu, queryFn: api.menu.items }),
  tables: () => queryOptions({ queryKey: queryKeys.tables, queryFn: api.tables.list }),
  tickets: () => queryOptions({ queryKey: queryKeys.tickets, queryFn: api.kitchen.list }),
  order: (id: number) => queryOptions({ queryKey: queryKeys.order(id), queryFn: () => api.orders.get(id) })
};
