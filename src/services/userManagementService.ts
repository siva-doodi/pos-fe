import type { AxiosInstance } from 'axios';
import { unwrap } from './unwrap';
import type { User } from '@/types/api';

export interface CreateStaffPayload { name: string; email: string; password: string; role: 'cashier' | 'kitchen' }
export interface UpdateStaffPayload { name?: string; role?: 'cashier' | 'kitchen'; is_active?: boolean; password?: string }
export const createUserManagementService = (http: AxiosInstance) => ({
  list: () => unwrap<User[]>(http.get('/users')),
  create: (body: CreateStaffPayload) => unwrap<User>(http.post('/users', body)),
  update: (id: number, body: UpdateStaffPayload) => unwrap<User>(http.put(`/users/${id}`, body))
});
