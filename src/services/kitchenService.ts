import type { AxiosInstance } from 'axios';
import { unwrap } from './unwrap';
import type { KitchenTicket } from '@/types/api';
export const createKitchenService = (http: AxiosInstance) => ({
  list: () => unwrap<KitchenTicket[]>(http.get('/kitchen/tickets')),
  advance: (id: number) => unwrap<KitchenTicket>(http.patch(`/kitchen/tickets/${id}/advance`))
});
