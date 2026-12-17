import type { Metadata } from 'next';
import { LoadBoundary } from '@/components/ui/LoadBoundary';
import { KitchenScreen } from '@/components/kitchen/KitchenScreen';
import { loadKitchenData } from '@/lib/server/loaders';

export const metadata: Metadata = { title: 'Kitchen' };
export const dynamic = 'force-dynamic';

export default async function KitchenPage() {
  return <LoadBoundary result={await loadKitchenData()} render={(data) => <KitchenScreen initial={data} />} />;
}
