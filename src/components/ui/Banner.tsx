import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
export function Banner({ tone, children }: { tone: 'error' | 'warn'; children: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('mb-3 rounded-xl border px-3 py-2 text-[13px]', tone === 'error' ? 'border-[#f5c2c7] bg-[#fff0f1] text-danger' : 'border-[#fde3a7] bg-[#fff8e6] text-[#92600a]')}>
      {children}
    </div>
  );
}
