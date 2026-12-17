'use client';
import type { ReactNode } from 'react';
import { ToastProvider } from '@/providers/ToastProvider';
import { QueryProvider } from '@/providers/QueryProvider';
import { OfflineServiceWorker } from '@/lib/offline/register';
export function AppProviders({ children }: { children: ReactNode }) {
  return <ToastProvider><QueryProvider><OfflineServiceWorker />{children}</QueryProvider></ToastProvider>;
}
