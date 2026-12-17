'use client';
import { useEffect } from 'react';

/** Caches Next.js assets. The authenticated Orders page is cached separately after user scoping. */
export function OfflineServiceWorker() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').then(async (registration) => {
      await navigator.serviceWorker.ready;
      const worker = navigator.serviceWorker.controller ?? registration.active;
      if (!worker) return;
      const assets = performance.getEntriesByType('resource')
        .map((entry) => entry.name)
        .filter((name) => name.startsWith(window.location.origin + '/_next/static/'));
      worker.postMessage({ type: 'CACHE_ASSETS', urls: assets });
    }).catch((error) => console.warn('POS offline cache registration failed:', error));
  }, []);
  return null;
}
