import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { getErrorMessage, normalizeError } from '@/lib/errors';

declare module '@tanstack/react-query' {
  interface Register { mutationMeta: { silent?: boolean } }
}

/** Central error policy: failed mutations toast automatically; background refetch failures toast only if we already have data. */
export function makeQueryClient(notifyError: (message: string) => void) {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => { if (query.state.data !== undefined) notifyError(getErrorMessage(error)); }
    }),
    mutationCache: new MutationCache({
      onError: (error, _v, _c, mutation) => { if (!mutation.meta?.silent) notifyError(getErrorMessage(error)); }
    }),
    defaultOptions: {
      queries: {
        staleTime: 15_000,
        refetchOnWindowFocus: true,
        retry: (count, error) => {
          const { status } = normalizeError(error);
          return !(status >= 400 && status < 500) && count < 2;
        }
      },
      mutations: { retry: false }
    }
  });
}
