import Cookies from 'js-cookie';
import { TOKEN_COOKIE } from '@/lib/constants';
// NOTE: kept readable by JS so axios and Socket.IO can send it. Server components read the same cookie for SSR.
export const tokenStore = {
  get: () => Cookies.get(TOKEN_COOKIE),
  set: (token: string) =>
    Cookies.set(TOKEN_COOKIE, token, { expires: 7, sameSite: 'lax', path: '/', secure: typeof location !== 'undefined' && location.protocol === 'https:' }),
  clear: () => Cookies.remove(TOKEN_COOKIE, { path: '/' })
};
