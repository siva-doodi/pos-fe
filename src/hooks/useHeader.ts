import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useClock } from '@/hooks/useClock';
import { queries } from '@/lib/queries';
import { ROUTES } from '@/lib/constants';

export interface HeaderTab { href: string; label: string; active: boolean; badge?: number }

export function useHeader(connected: boolean) {
  const { user, restaurant, logout } = useAuth();
  const pathname = usePathname();
  const clock = useClock();
  const canOrders = user.role !== 'kitchen';
  const canKitchen = user.role !== 'cashier';
  const tickets = useQuery({ ...queries.tickets(), enabled: canKitchen });

  const tabs: HeaderTab[] = [];
  if (canOrders) tabs.push({ href: ROUTES.orders, label: 'Orders', active: pathname.startsWith(ROUTES.orders) });
  if (canKitchen) tabs.push({ href: ROUTES.kitchen, label: 'Kitchen', active: pathname.startsWith(ROUTES.kitchen), badge: tickets.data?.length ?? 0 });

  return {
    restaurantName: restaurant.name,
    initial: (restaurant.name.trim()[0] ?? 'P').toUpperCase(),
    tabs,
    status: `${clock ? `${clock} · ` : ''}${connected ? 'live' : 'offline'}`,
    connected,
    canManage: user.role === 'owner',
    logout
  };
}
