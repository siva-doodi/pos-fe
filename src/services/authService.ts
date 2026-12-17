import type { AxiosInstance } from 'axios';
import { unwrap } from './unwrap';
import type { AuthResult, LoginPayload, RegisterPayload, Session } from '@/types/api';
export const createAuthService = (http: AxiosInstance) => ({
  login: (body: LoginPayload) => unwrap<AuthResult>(http.post('/auth/login', body)),
  register: (body: RegisterPayload) => unwrap<AuthResult>(http.post('/auth/register', body)),
  me: () => unwrap<Session>(http.get('/auth/me')),
  updateRestaurant: (body: { name: string; phone?: string; address?: string; location?: string; gst_number?: string; receipt_footer?: string; receipt_paper_width?: '58mm' | '80mm'; currency: string }) => unwrap<Session['restaurant']>(http.put('/auth/me', body))
});
