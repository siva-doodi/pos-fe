import 'server-only';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/server/session';
import { getServerHttp } from '@/lib/server/http';
import { createServices } from '@/services';
import { normalizeError } from '@/lib/errors';
import { homeFor, ROUTES } from '@/lib/constants';
import type { Category, DiningTable, KitchenTicket, MenuItem, Order, Role, Session } from '@/types/api';

export type LoadResult<T> = { ok: true; data: T } | { ok: false; message: string; status: number };
export interface OrdersInitialData { categories: Category[]; menu: MenuItem[]; tables: DiningTable[]; order: Order | null; orders: Order[] }
export interface KitchenInitialData { tickets: KitchenTicket[] }

function fail(e: unknown): LoadResult<never> {
  const err = normalizeError(e);
  if (err.code === 'UNAUTHORIZED') redirect(`${ROUTES.login}?expired=1`);
  return { ok: false, message: err.message, status: err.status };
}

async function guard(roles: Role[]): Promise<LoadResult<Session>> {
  let session: Session | null;
  try { session = await getSession(); } catch (e) { return fail(e); }
  if (!session) redirect(`${ROUTES.login}?expired=1`);
  if (!roles.includes(session.user.role)) redirect(homeFor(session.user.role));
  return { ok: true, data: session };
}

export async function loadOrdersData(): Promise<LoadResult<OrdersInitialData>> {
  const g = await guard(['owner', 'cashier']);
  if (!g.ok) return g;
  const s = createServices(getServerHttp());
  try {
    const [categories, menu, tables] = await Promise.all([s.menu.categories(), s.menu.items(), s.tables.list()]);
    const orderIds = [...new Set(tables.map((table) => table.open_order_id).filter((id): id is number => id !== null))];
    const orders = await Promise.all(orderIds.map((id) => s.orders.get(id)));
    const first = tables[0];
    const order = first?.open_order_id ? orders.find((item) => item.id === first.open_order_id) ?? null : null;
    return { ok: true, data: { categories, menu, tables, order, orders } };
  } catch (e) { return fail(e); }
}

export async function loadKitchenData(): Promise<LoadResult<KitchenInitialData>> {
  const g = await guard(['owner', 'kitchen']);
  if (!g.ok) return g;
  try {
    return { ok: true, data: { tickets: await createServices(getServerHttp()).kitchen.list() } };
  } catch (e) { return fail(e); }
}
