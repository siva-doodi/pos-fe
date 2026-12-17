'use client';
import Link from 'next/link';
import { AuthCard } from '@/components/auth/AuthCard';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useLoginForm } from '@/hooks/useLoginForm';
import { ROUTES } from '@/lib/constants';

export function LoginForm({ expired }: { expired: boolean }) {
  const f = useLoginForm();
  return (
    <AuthCard
      title="Sign in"
      subtitle="Welcome back. Sign in to your restaurant."
      footer={<>New restaurant? <Link href={ROUTES.register} className="font-semibold text-g">Create an account</Link></>}
    >
      {expired && !f.formError && <Banner tone="warn">Your session has expired. Please sign in again.</Banner>}
      {f.formError && <Banner tone="error">{f.formError}</Banner>}
      <form onSubmit={f.handleSubmit} noValidate className="grid gap-3">
        <TextField label="Email" type="email" autoComplete="email" {...f.field('email')} />
        <TextField label="Password" type="password" autoComplete="current-password" {...f.field('password')} />
        <Button type="submit" variant="primary" disabled={f.submitting} className="mt-1 min-h-[44px]">{f.submitting ? 'Signing in…' : 'Sign in'}</Button>
      </form>
    </AuthCard>
  );
}
