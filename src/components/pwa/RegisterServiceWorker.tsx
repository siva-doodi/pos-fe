'use client';
import { useEffect } from 'react';

export default function RegisterServiceWorker() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    let registrationRef: ServiceWorkerRegistration | null = null;
    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' });
        registrationRef = registration;
        await registration.update().catch(() => undefined);
        console.log('POS Service Worker registered:', registration.scope);
      } catch (error) {
        console.error('Service worker registration failed:', error);
      }
    };
    void register();
    const onVisible = () => { if (document.visibilityState === 'visible') void registrationRef?.update().catch(() => undefined); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);
  return null;
}
