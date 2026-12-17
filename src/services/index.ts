import type { AxiosInstance } from 'axios';
import { createAuthService } from './authService';
import { createMenuService } from './menuService';
import { createTableService } from './tableService';
import { createOrderService } from './orderService';
import { createKitchenService } from './kitchenService';
import { createCategoryService } from './categoryService';
import { createMenuManagementService } from './menuManagementService';
import { createTableManagementService } from './tableManagementService';
import { createUserManagementService } from './userManagementService';

/** Builds every service on top of one axios instance (browser or server). */
export const createServices = (http: AxiosInstance) => ({
  auth: createAuthService(http),
  menu: createMenuService(http),
  tables: createTableService(http),
  orders: createOrderService(http),
  kitchen: createKitchenService(http),
  categoryManagement: createCategoryService(http),
  menuManagement: createMenuManagementService(http),
  tableManagement: createTableManagementService(http),
  users: createUserManagementService(http)
});
export type Services = ReturnType<typeof createServices>;
