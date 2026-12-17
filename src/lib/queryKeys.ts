export const queryKeys = {
  categories: ['categories'] as const,
  menu: ['menu'] as const,
  tables: ['tables'] as const,
  tickets: ['tickets'] as const,
  users: ['users'] as const,
  dashboardSummary: ['dashboard-summary'] as const,
  order: (id: number) => ['order', id] as const,
  billChange: (tableId: number | undefined) => ['bill-change', tableId] as const
};
