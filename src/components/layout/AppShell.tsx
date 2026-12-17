'use client';
import type { ReactNode } from 'react';
import { Header } from '@/components/layout/Header';
import { useRealtime } from '@/hooks/useRealtime';

export function AppShell({ children }: { children: ReactNode }) {
  const { connected } = useRealtime();
  return <><Header connected={connected} /><div className="mx-auto max-w-[1500px] px-5 py-4 mob:px-[14px] mob:pb-24 mob:pt-3">{children}</div></>;
}
