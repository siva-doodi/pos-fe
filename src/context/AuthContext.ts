import { createContext } from 'react';
import type { Restaurant, User } from '@/types/api';
export interface AuthValue { user: User; restaurant: Restaurant; logout: () => void }
export const AuthContext = createContext<AuthValue | null>(null);
