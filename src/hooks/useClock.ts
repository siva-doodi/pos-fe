import { useNow } from '@/hooks/useNow';
import { formatClock } from '@/lib/format';
export function useClock() {
  const now = useNow(1000);
  return now === null ? '' : formatClock(now);
}
