import type { Metadata } from 'next';
import { LoadBoundary } from '@/components/ui/LoadBoundary';
import { OrdersScreen } from '@/components/orders/OrdersScreen';
import { loadOrdersData } from '@/lib/server/loaders';

export const metadata: Metadata = { title: 'Orders' };
export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  return <LoadBoundary result={await loadOrdersData()} render={(data) => <div data-pos-offline-shell="true"><OrdersScreen initial={data} /></div>} />;
}
