import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/auth/LoginForm';
import { getSession } from '@/lib/server/session';
import { homeFor } from '@/lib/constants';

export const metadata: Metadata = { title: 'Sign in' };
export const dynamic = 'force-dynamic';

export default async function LoginPage({ searchParams }: { searchParams: { expired?: string } }) {
  const session = await getSession().catch(() => null); // API down: still show the form
  if (session) redirect(homeFor(session.user.role));
  return <LoginForm expired={searchParams.expired === '1'} />;
}
