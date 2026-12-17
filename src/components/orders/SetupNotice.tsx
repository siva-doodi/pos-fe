'use client';
import Link from 'next/link';
import { EmptyState } from '@/components/ui/EmptyState';
export function SetupNotice({ hasTables, hasMenu, canManage }: { hasTables: boolean; hasMenu: boolean; canManage: boolean }) {
  const missing = [!hasTables && 'dining tables', !hasMenu && 'menu items'].filter(Boolean).join(' and ');
  return (
    <EmptyState title="Let's finish setting up your restaurant">
      <p>You haven't added {missing} yet. {canManage ? 'Open Restaurant Setup to create categories, add dishes and prices, configure tables, and add staff accounts. Your changes will be saved to your restaurant database.' : 'Please ask your restaurant owner to complete the setup before taking orders.'}</p>
      {canManage && <Link href="/manage" className="mt-4 inline-flex min-h-10 items-center justify-center rounded-[10px] bg-g px-4 py-2 text-[13px] font-bold text-white transition hover:bg-g2">Open restaurant setup</Link>}
    </EmptyState>
  );
}
