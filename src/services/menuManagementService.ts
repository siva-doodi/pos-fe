import type { AxiosInstance } from 'axios';
import { unwrap } from './unwrap';
import type { MenuItem } from '@/types/api';

export interface MenuItemPayload {
  category_id: number;
  name: string;
  description?: string;
  price: number;
  is_veg: boolean;
  is_available: boolean;
  sort_order?: number;
}
export const createMenuManagementService = (http: AxiosInstance) => ({
  list: () => unwrap<MenuItem[]>(http.get('/menu')),
  create: (body: MenuItemPayload) => unwrap<MenuItem>(http.post('/menu', body)),
  update: (id: number, body: Partial<MenuItemPayload>) => unwrap<MenuItem>(http.put(`/menu/${id}`, body)),
  remove: (id: number) => unwrap<{ id: number; deleted: boolean }>(http.delete(`/menu/${id}`))
});
