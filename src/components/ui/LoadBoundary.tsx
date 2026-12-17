import type { ReactNode } from 'react';
import type { LoadResult } from '@/lib/server/loaders';
import { LoadError } from '@/components/ui/LoadError';
/** Server component: renders the page when data loaded, or a friendly error with Retry. Keeps pages free of branching. */
export function LoadBoundary<T>({ result, render }: { result: LoadResult<T>; render: (data: T) => ReactNode }) {
  return result.ok ? <>{render(result.data)}</> : <LoadError message={result.message} />;
}
