
'use client';

import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

export function OfflineUserScope() {
  const { user, restaurant } = useAuth();

  useEffect(() => {
    if (!user?.id || !restaurant?.id) return;
    if (!('serviceWorker' in navigator)) return;

    let cancelled = false;

    navigator.serviceWorker.ready
      .then((registration) => {
        if (cancelled) return;

        const worker =
          registration.active ?? navigator.serviceWorker.controller;

        worker?.postMessage({
          type: 'SET_USER_SCOPE',
          userId: Number(user.id),
          restaurantId: Number(restaurant.id),
        });
      })
      .catch((error) => {
        console.error('Unable to set POS offline scope:', error);
      });

    return () => {
      cancelled = true;
    };
  }, [user.id, restaurant.id]);

  return null;
}
