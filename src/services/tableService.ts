import type { AxiosInstance } from 'axios';
import { unwrap } from './unwrap';
import type { DiningTable } from '@/types/api';
export const createTableService = (http: AxiosInstance) => ({
  list: () => unwrap<DiningTable[]>(http.get('/tables'))
});
