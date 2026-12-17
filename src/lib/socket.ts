import { io, type Socket } from 'socket.io-client';
import { env } from '@/lib/env';
export const createSocket = (token: string): Socket =>
  io(env.socketUrl, { auth: { token }, transports: ['websocket', 'polling'], reconnectionDelayMax: 8000 });
