import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { getSession } from '@/lib/server/session';
import { homeFor } from '@/lib/constants';

export const metadata: Metadata = { title: 'Create your restaurant' };
export const dynamic = 'force-dynamic';

export default async function RegisterPage() {
  const session = await getSession().catch(() => null);
  if (session) redirect(homeFor(session.user.role));
  return <RegisterForm />;
}
