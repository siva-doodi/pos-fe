import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import './globals.css';
import RegisterServiceWorker from '@/components/pwa/RegisterServiceWorker';
import { AppProviders } from '@/providers/AppProviders';

export const metadata: Metadata = { title: { default: 'Restaurant POS', template: '%s · Restaurant POS' }, description: 'Take orders, send them to the kitchen and print bills.', manifest: '/manifest.json', appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Restaurant POS' }, icons: { icon: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }], apple: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f1f6f4' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body><AppProviders>{children}</AppProviders></body>
    </html>
  );
}
