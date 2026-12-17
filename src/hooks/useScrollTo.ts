import { useCallback, useRef } from 'react';
export function useScrollTo<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const scroll = useCallback(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), []);
  return { ref, scroll };
}
