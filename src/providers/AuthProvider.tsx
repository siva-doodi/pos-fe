'use client';
import { useCallback, useMemo, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { AuthContext } from '@/context/AuthContext';
import { tokenStore } from '@/lib/auth/tokenStore';
import { ROUTES } from '@/lib/constants';
import type { Session } from '@/types/api';
import { OfflineUserScope } from '@/components/pwa/OfflineUserScope';
export function AuthProvider({ session, children }: { session: Session; children: ReactNode }) {
  const router = useRouter();
  const qc = useQueryClient();
  const logout = useCallback(() => {
    if (typeof navigator !== 'undefined') navigator.serviceWorker?.controller?.postMessage({ type: 'CLEAR_PRIVATE_CACHE' });
    if (typeof window !== 'undefined' && 'caches' in window) void caches.keys().then((names) => Promise.all(names.filter((name) => name.startsWith('restaurant-pos-private-') || name === 'restaurant-pos-meta-v1').map((name) => caches.delete(name))));
    tokenStore.clear();
    qc.clear();
    router.replace(ROUTES.login);
    router.refresh();
  }, [qc, router]);
  const value = useMemo(() => ({ user: session.user, restaurant: session.restaurant, logout }), [session, logout]);
  return (
  <AuthContext.Provider value={value}>
    <OfflineUserScope />
    {children}
  </AuthContext.Provider>
);;
}
