import type { AxiosInstance } from 'axios';
import { unwrap } from './unwrap';
import type { Category, MenuItem } from '@/types/api';
export const createMenuService = (http: AxiosInstance) => ({
  categories: () => unwrap<Category[]>(http.get('/categories')),
  items: () => unwrap<MenuItem[]>(http.get('/menu'))
});
