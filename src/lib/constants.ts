import type { Role } from '@/types/api';
export const TOKEN_COOKIE = 'pos_token';
export const ROUTES = { login: '/login', register: '/register', orders: '/orders', kitchen: '/kitchen' } as const;
export const homeFor = (role: Role) => (role === 'kitchen' ? ROUTES.kitchen : ROUTES.orders);
export const LATE_TICKET_MS = 10 * 60 * 1000;
// Category tile colours (letter colour, tint). Cycles when a restaurant has more categories.
export const CATEGORY_THEMES = [
  { a: '#b45309', t: '#fef3c7' }, { a: '#047857', t: '#d1fae5' }, { a: '#c2410c', t: '#ffedd5' },
  { a: '#be185d', t: '#fce7f3' }, { a: '#0369a1', t: '#e0f2fe' }, { a: '#6d28d9', t: '#ede9fe' }
];
export const themeAt = (i: number) => CATEGORY_THEMES[i % CATEGORY_THEMES.length];
