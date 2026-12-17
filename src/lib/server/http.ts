import 'server-only';
import { cookies } from 'next/headers';
import { createHttpClient } from '@/lib/http/createClient';
import { env } from '@/lib/env';
import { TOKEN_COOKIE } from '@/lib/constants';

export function getServerHttp() {
  const token = cookies().get(TOKEN_COOKIE)?.value;
  return createHttpClient({ baseURL: env.serverApiUrl, getToken: () => token, timeout: 10000 });
}
