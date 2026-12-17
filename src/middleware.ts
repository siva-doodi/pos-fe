import { NextResponse, type NextRequest } from 'next/server';
import { ROUTES, TOKEN_COOKIE } from '@/lib/constants';
import { decodeRole } from '@/lib/auth/jwt';

const redirectTo = (req: NextRequest, pathname: string) => {
  const url = req.nextUrl.clone();
  url.pathname = pathname;
  url.search = '';
  return NextResponse.redirect(url);
};

// Cheap gate so users get a real 307 instead of a flash of the wrong page.
// Whether the token is valid is checked server-side in getSession(), and the API enforces roles.
export function middleware(req: NextRequest) {
  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) return redirectTo(req, ROUTES.login);
  const role = decodeRole(token);
  const path = req.nextUrl.pathname;
  if (role === 'kitchen' && path.startsWith(ROUTES.orders)) return redirectTo(req, ROUTES.kitchen);
  if (role === 'cashier' && path.startsWith(ROUTES.kitchen)) return redirectTo(req, ROUTES.orders);
  return NextResponse.next();
}
export const config = { matcher: ['/', '/orders/:path*', '/kitchen/:path*'] };
