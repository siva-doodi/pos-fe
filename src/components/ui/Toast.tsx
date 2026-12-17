import { cn } from '@/lib/cn';
export type ToastType = 'success' | 'error';
export function Toast({ message, type, open }: { message: string; type: ToastType; open: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'pointer-events-none fixed bottom-6 left-1/2 z-40 max-w-[90vw] -translate-x-1/2 rounded-full px-5 py-[10px] text-center font-semibold text-white transition duration-300 mob:bottom-[88px]',
        type === 'error' ? 'bg-danger' : 'bg-ink',
        open ? 'translate-y-0 opacity-100' : 'translate-y-[90px] opacity-0'
      )}
    >
      {message}
    </div>
  );
}
