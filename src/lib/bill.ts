import type { Order } from '@/types/api';
export const round2 = (n: number) => Math.round(n * 100) / 100;
export const countItems = (o?: Order | null) => (o ? o.items.reduce((a, i) => a + i.quantity, 0) : 0);
export const pendingItems = (o?: Order | null) => (o ? o.items.reduce((a, i) => a + (i.quantity - i.sent_qty), 0) : 0);

/** Same rules as the API: quantity never drops below what the kitchen already received. */
export function applyDelta(order: Order, dish: { id: number; name: string; price: number }, delta: number): Order {
  const items = [...order.items];
  const idx = items.findIndex((i) => i.menu_item_id === dish.id);
  if (idx < 0) {
    if (delta <= 0) return order;
    items.push({ id: -dish.id, order_id: order.id, menu_item_id: dish.id, name: dish.name, unit_price: dish.price, quantity: delta, sent_qty: 0 });
  } else {
    const line = items[idx];
    const q = Math.max(line.sent_qty, line.quantity + delta);
    if (q <= 0) items.splice(idx, 1);
    else items[idx] = { ...line, quantity: q };
  }
  const total = round2(items.reduce((a, i) => a + i.unit_price * i.quantity, 0));
  return { ...order, items, subtotal: total, total };
}
