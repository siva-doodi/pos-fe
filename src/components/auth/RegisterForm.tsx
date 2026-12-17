'use client';
import Link from 'next/link';
import { AuthCard } from '@/components/auth/AuthCard';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useRegisterForm } from '@/hooks/useRegisterForm';
import { ROUTES } from '@/lib/constants';

export function RegisterForm() {
  const f = useRegisterForm();
  return (
    <AuthCard
      title="Create your restaurant"
      subtitle="Set up your POS in a minute. You can add tables and menu after."
      footer={<>Already registered? <Link href={ROUTES.login} className="font-semibold text-g">Sign in</Link></>}
    >
      {f.formError && <Banner tone="error">{f.formError}</Banner>}
      <form onSubmit={f.handleSubmit} noValidate className="grid gap-3">
        <TextField label="Restaurant name" autoComplete="organization" {...f.field('restaurant_name')} />
        <TextField label="Your name" autoComplete="name" {...f.field('name')} />
        <TextField label="Email" type="email" autoComplete="email" {...f.field('email')} />
        <TextField label="Password" type="password" autoComplete="new-password" {...f.field('password')} />
        <TextField label="Phone (optional)" type="tel" autoComplete="tel" {...f.field('phone')} />
        <Button type="submit" variant="primary" disabled={f.submitting} className="mt-1 min-h-[44px]">{f.submitting ? 'Creating…' : 'Create account'}</Button>
      </form>
    </AuthCard>
  );
}
