import type { AxiosInstance } from 'axios';
import { unwrap } from './unwrap';
import type { Category } from '@/types/api';

export interface CategoryPayload { name: string; sort_order?: number }
export const createCategoryService = (http: AxiosInstance) => ({
  list: () => unwrap<Category[]>(http.get('/categories')),
  create: (body: CategoryPayload) => unwrap<Category>(http.post('/categories', body)),
  update: (id: number, body: CategoryPayload) => unwrap<Category>(http.put(`/categories/${id}`, body)),
  remove: (id: number) => unwrap<{ id: number; deleted: boolean }>(http.delete(`/categories/${id}`))
});
