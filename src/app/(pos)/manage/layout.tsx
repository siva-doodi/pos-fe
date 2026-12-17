import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/server/session';
import { ROUTES, homeFor } from '@/lib/constants';

export default async function ManagementLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect(ROUTES.login);
  if (session.user.role !== 'owner') redirect(homeFor(session.user.role));
  return <div className="mx-auto max-w-[1280px]">{children}</div>;
}
