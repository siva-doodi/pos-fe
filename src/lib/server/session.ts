import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { TOKEN_COOKIE } from '@/lib/constants';
import { createServices } from '@/services';
import { getServerHttp } from '@/lib/server/http';
import { normalizeError } from '@/lib/errors';
import type { Session } from '@/types/api';

/** Current session for this request (null = not signed in / expired). Throws only for real failures (API down). */
export const getSession = cache(async (): Promise<Session | null> => {
  if (!cookies().get(TOKEN_COOKIE)?.value) return null;
  try {
    return await createServices(getServerHttp()).auth.me();
  } catch (e) {
    const err = normalizeError(e);
    if (err.code === 'UNAUTHORIZED') return null;
    throw err;
  }
});
