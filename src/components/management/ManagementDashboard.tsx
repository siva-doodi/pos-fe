'use client';
import Link from 'next/link';
import { ManagementIcon } from './ManagementIcon';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/client';
import { queryKeys } from '@/lib/queryKeys';
import { ManagementHeading, ManagementCard } from './ManagementUI';
import { Spinner } from '@/components/ui/Spinner';

const cards = [
  { title: 'Categories', href: '/manage/categories', icon: 'tags' as const, hint: 'Organise your dishes', key: 'categories' },
  { title: 'Menu items', href: '/manage/menu', icon: 'utensils' as const, hint: 'Manage dishes and prices', key: 'menu' },
  { title: 'Dining tables', href: '/manage/tables', icon: 'table' as const, hint: 'Configure your floor', key: 'tables' },
  { title: 'Staff & users', href: '/manage/users', icon: 'users' as const, hint: 'Manage team access', key: 'users' },
  { title: 'Restaurant profile', href: '/manage/profile', icon: 'settings' as const, hint: 'Name, contact and address', key: 'profile' }
];
export function ManagementDashboard() {
  const categories = useQuery({ queryKey: queryKeys.categories, queryFn: api.categoryManagement.list });
  const menu = useQuery({ queryKey: queryKeys.menu, queryFn: api.menuManagement.list });
  const tables = useQuery({ queryKey: queryKeys.tables, queryFn: api.tableManagement.list });
  const users = useQuery({ queryKey: queryKeys.users, queryFn: api.users.list });
  const loading = categories.isLoading || menu.isLoading || tables.isLoading || users.isLoading;
  const counts: Record<string, number | string> = { categories: categories.data?.length || 0, menu: menu.data?.length || 0, tables: tables.data?.length || 0, users: users.data?.filter((u) => u.role !== 'owner').length || 0, profile: 'Edit' };
  return <><ManagementHeading title="Restaurant setup" description="Manage your restaurant details, menu, dining tables and staff accounts from one place."/><div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">{cards.map((card) => { const iconName = card.icon; return <Link key={card.key} href={card.href} className="group rounded-2xl border border-line bg-white p-4 shadow-[0_5px_20px_rgba(16,35,27,.035)] transition hover:-translate-y-0.5 hover:border-gb hover:shadow-md"><div className="mb-4 flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gl text-g"><ManagementIcon name={iconName} size={19}/></span><ManagementIcon name="arrow" size={17} className="text-mute transition group-hover:text-g"/></div><p className="text-[26px] font-extrabold text-ink">{loading ? '—' : counts[card.key]}</p><p className="mt-1 font-bold text-ink">{card.title}</p><p className="mt-0.5 text-xs text-mute">{card.hint}</p></Link>; })}</div><ManagementCard><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fff5df] text-[#9a6508]"><ManagementIcon name="settings" size={19}/></span><div><h2 className="font-bold text-ink">Complete your restaurant setup</h2><p className="mt-1 text-[13px] leading-6 text-mute">Start by adding categories, then add menu items and prices. Configure your dining tables and create cashier or kitchen logins for your team. Your changes are stored in your restaurant database.</p></div></div>{loading && <div className="pt-2"><Spinner label="Loading setup counts"/></div>}</ManagementCard></>;
}
