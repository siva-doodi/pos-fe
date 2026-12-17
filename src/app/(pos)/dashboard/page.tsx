import { redirect } from 'next/navigation';
import { getSession } from '@/lib/server/session';
import { DashboardPage } from '@/components/dashboard/DashboardPage';

export default async function DashboardRoute() {
  const session = await getSession();
  if (!session) redirect('/login');
  if (session.user.role === 'kitchen') redirect('/kitchen');
  return <DashboardPage />;
}
