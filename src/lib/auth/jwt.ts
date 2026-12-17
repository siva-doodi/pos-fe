import type { Role } from '@/types/api';
const ROLES: Role[] = ['owner', 'cashier', 'kitchen'];
/** Reads the role claim for routing only (no signature check). Real authorization always happens in the API. */
export function decodeRole(token: string): Role | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return ROLES.includes(json.role) ? json.role : null;
  } catch { return null; }
}
