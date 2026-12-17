'use client';
import { useState, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { makeQueryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/useToast';

export function QueryProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [client] = useState(() => makeQueryClient(toast.error));
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
