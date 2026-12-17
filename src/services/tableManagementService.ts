import type { AxiosInstance } from 'axios';
import { unwrap } from './unwrap';
import type { DiningTable } from '@/types/api';

export interface TablePayload { name: string; seats: number }
export interface BulkTablePayload { count: number; prefix?: string; seats?: number }
export const createTableManagementService = (http: AxiosInstance) => ({
  list: () => unwrap<DiningTable[]>(http.get('/tables')),
  create: (body: TablePayload) => unwrap<DiningTable>(http.post('/tables', body)),
  createBulk: (body: BulkTablePayload) => unwrap<DiningTable[]>(http.post('/tables/bulk', body)),
  update: (id: number, body: Partial<TablePayload>) => unwrap<DiningTable>(http.put(`/tables/${id}`, body)),
  remove: (id: number) => unwrap<{ id: number; deleted: boolean }>(http.delete(`/tables/${id}`))
});
