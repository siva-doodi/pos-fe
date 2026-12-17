import { createHttpClient } from '@/lib/http/createClient';
import { tokenStore } from '@/lib/auth/tokenStore';
import { env } from '@/lib/env';
import { ROUTES } from '@/lib/constants';

export const browserHttp = createHttpClient({
  baseURL: env.apiUrl,
  getToken: () => tokenStore.get(),
  onUnauthorized: () => {
    tokenStore.clear();
    if (typeof window !== 'undefined' && !window.location.pathname.startsWith(ROUTES.login)) {
      window.location.assign(`${ROUTES.login}?expired=1`);
    }
  }
});
console.log('AXIOS BASE URL:', browserHttp.defaults.baseURL);