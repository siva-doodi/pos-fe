import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { AuthProvider } from '@/providers/AuthProvider';
import { AppShell } from '@/components/layout/AppShell';
import { LoadError } from '@/components/ui/LoadError';
import { getSession } from '@/lib/server/session';
import { normalizeError } from '@/lib/errors';
import { ROUTES } from '@/lib/constants';
import type { Session } from '@/types/api';

export const dynamic = 'force-dynamic';

export default async function PosLayout({ children }: { children: ReactNode }) {
  let session: Session | null;
  try { session = await getSession(); } catch (e) { return <LoadError message={normalizeError(e).message} />; }
  if (!session) redirect(`${ROUTES.login}?expired=1`);
  return (
    <AuthProvider session={session}>
      <AppShell>{children}</AppShell>
    </AuthProvider>
  );
}
