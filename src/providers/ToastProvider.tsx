'use client';
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { ToastContext } from '@/context/ToastContext';
import { Toast, type ToastType } from '@/components/ui/Toast';

export function ToastProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ message: string; type: ToastType; open: boolean }>({ message: '', type: 'success', open: false });
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const show = useCallback((message: string, type: ToastType) => {
    clearTimeout(timer.current);
    setState({ message, type, open: true });
    timer.current = setTimeout(() => setState((s) => ({ ...s, open: false })), type === 'error' ? 4500 : 2200);
  }, []);
  const api = useMemo(() => ({ success: (m: string) => show(m, 'success'), error: (m: string) => show(m, 'error') }), [show]);
  return (
    <ToastContext.Provider value={api}>
      {children}
      <Toast {...state} />
    </ToastContext.Provider>
  );
}
