export type Role = 'owner' | 'cashier' | 'kitchen';
export interface Restaurant { id: number; name: string; slug: string; phone?: string | null; address?: string | null; location?: string | null; gst_number?: string | null; receipt_footer?: string | null; receipt_paper_width?: '58mm' | '80mm'; currency: string }
export interface User { id: number; restaurant_id: number; name: string; email: string; role: Role; is_active: boolean }
export interface Session { user: User; restaurant: Restaurant }
export interface AuthResult extends Session { token: string }
export interface RegisterPayload { restaurant_name: string; name: string; email: string; password: string; phone?: string }
export interface LoginPayload { email: string; password: string }

export interface Category { id: number; name: string; sort_order: number }
export interface MenuItem {
  id: number; category_id: number | null; name: string; description: string | null;
  price: number; is_veg: boolean; is_available: boolean; sort_order: number
}
export interface DiningTable {
  id: number; name: string; seats: number; status: 'free' | 'occupied';
  open_order_id: number | null; item_count: number; total: number
}
export interface OrderItem {
  id: number; order_id: number; menu_item_id: number | null; name: string;
  unit_price: number; quantity: number; sent_qty: number
}
export interface Order {
  id: number; table_id: number | null; bill_no: number; client_order_id?: string | null; status: 'open' | 'paid' | 'cancelled';
  subtotal: number; total: number; payment_method: string | null; items: OrderItem[];
  table?: { id: number; name: string } | null
}
export type TicketStatus = 'new' | 'cooking' | 'ready' | 'done';
export interface TicketItem { id: number; name: string; quantity: number }
export interface KitchenTicket {
  id: number; order_id: number; table_id: number | null; status: TicketStatus;
  sent_at: string; items: TicketItem[]; table?: { id: number; name: string } | null
}
export interface Bill {
  bill_no: number; date: string; status: string; table: string | null; total: number; offline_copy?: boolean;
  restaurant: { name: string; address?: string | null; phone?: string | null; location?: string | null; gst_number?: string | null; receipt_footer?: string | null; receipt_paper_width?: '58mm' | '80mm'; currency: string };
  items: { name: string; quantity: number; unit_price: number; amount: number }[]
}
export type PaymentMethod = 'cash' | 'card' | 'upi';


/** Daily operational summary returned by GET /api/orders/summary. */
export interface DashboardSummary {
  open_tables: number;
  tickets_in_kitchen: number;
  orders_paid_today: number;
  sales_today: number;
}
