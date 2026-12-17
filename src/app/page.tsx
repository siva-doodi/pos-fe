import { redirect } from 'next/navigation';
import { getSession } from '@/lib/server/session';
import { homeFor, ROUTES } from '@/lib/constants';

export const dynamic = 'force-dynamic';
export default async function Home() {
  const session = await getSession();
  redirect(session ? homeFor(session.user.role) : ROUTES.login);
}
