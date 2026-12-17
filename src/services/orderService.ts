import type { AxiosInstance } from 'axios';
import { unwrap } from './unwrap';
import type { Bill, DashboardSummary, KitchenTicket, Order, PaymentMethod } from '@/types/api';
export interface OfflineSyncActionPayload {
  id: string; type: 'open' | 'add_item' | 'clear_unsent' | 'send_to_kitchen' | 'print' | 'pay';
  occurred_at?: string; table_id?: number; order_id?: number; client_order_id?: string; menu_item_id?: number; snapshot_name?: string; snapshot_unit_price?: number; quantity?: number; payment_method?: PaymentMethod;
}
export const createOrderService = (http: AxiosInstance) => ({
  summary: () => unwrap<DashboardSummary>(http.get('/orders/summary')),
  open: (tableId: number, clientOrderId?: string) => unwrap<Order>(http.post('/orders', { table_id: tableId, client_order_id: clientOrderId })),
  get: (id: number) => unwrap<Order>(http.get(`/orders/${id}`)),
  addItem: (id: number, menuItemId: number, quantity: number, actionId?: string) => unwrap<Order>(http.post(`/orders/${id}/items`, { menu_item_id: menuItemId, quantity, action_id: actionId })),
  clearUnsent: (id: number, actionId?: string) => unwrap<Order>(http.delete(`/orders/${id}/unsent`, { data: { action_id: actionId } })),
  sendToKitchen: (id: number, actionId?: string, occurredAt?: string) => unwrap<{ ticket: KitchenTicket | null; order: Order }>(http.post(`/orders/${id}/send-to-kitchen`, { action_id: actionId, occurred_at: occurredAt })),
  print: (id: number, actionId?: string, occurredAt?: string) => unwrap<Bill>(http.post(`/orders/${id}/print`, { action_id: actionId, occurred_at: occurredAt })),
  pay: (id: number, payment_method: PaymentMethod = 'cash', actionId?: string, occurredAt?: string) => unwrap<Order>(http.post(`/orders/${id}/pay`, { payment_method, action_id: actionId, occurred_at: occurredAt })),
  syncOffline: (actions: OfflineSyncActionPayload[]) => unwrap<{ synced_action_ids: string[]; synced_count: number; orders: { id: number; client_order_id: string | null; bill_no: number; status: string }[] }>(http.post('/orders/offline-sync', { actions }))
});
