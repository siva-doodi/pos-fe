'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/client';
import { queryKeys } from '@/lib/queryKeys';
import { useToast } from '@/hooks/useToast';
import type { CategoryPayload } from '@/services/categoryService';
import type { MenuItemPayload } from '@/services/menuManagementService';
import type { BulkTablePayload, TablePayload } from '@/services/tableManagementService';
import type { CreateStaffPayload, UpdateStaffPayload } from '@/services/userManagementService';

function useManagementMutation<TArgs, TResult>(
  mutationFn: (args: TArgs) => Promise<TResult>,
  keys: readonly (readonly unknown[])[],
  successMessage: string
) {
  const qc = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all(keys.map((queryKey) => qc.invalidateQueries({ queryKey: [...queryKey] })));
      toast.success(successMessage);
    },
    onError: (error: Error) => toast.error(error.message || 'Something went wrong. Please try again.')
  });
}

export function useCategoriesManagement() {
  const query = useQuery({ queryKey: queryKeys.categories, queryFn: api.categoryManagement.list });
  const create = useManagementMutation((body: CategoryPayload) => api.categoryManagement.create(body), [queryKeys.categories], 'Category created.');
  const update = useManagementMutation(({ id, body }: { id: number; body: CategoryPayload }) => api.categoryManagement.update(id, body), [queryKeys.categories, queryKeys.menu], 'Category updated.');
  const remove = useManagementMutation((id: number) => api.categoryManagement.remove(id), [queryKeys.categories, queryKeys.menu], 'Category deleted.');
  return { ...query, create, update, remove };
}

export function useMenuManagement() {
  const items = useQuery({ queryKey: queryKeys.menu, queryFn: api.menuManagement.list });
  const categories = useQuery({ queryKey: queryKeys.categories, queryFn: api.categoryManagement.list });
  const create = useManagementMutation((body: MenuItemPayload) => api.menuManagement.create(body), [queryKeys.menu], 'Menu item created.');
  const update = useManagementMutation(({ id, body }: { id: number; body: Partial<MenuItemPayload> }) => api.menuManagement.update(id, body), [queryKeys.menu], 'Menu item updated.');
  const remove = useManagementMutation((id: number) => api.menuManagement.remove(id), [queryKeys.menu], 'Menu item deleted.');
  return { items, categories, create, update, remove };
}

export function useTableManagement() {
  const query = useQuery({ queryKey: queryKeys.tables, queryFn: api.tableManagement.list });
  const create = useManagementMutation((body: TablePayload) => api.tableManagement.create(body), [queryKeys.tables], 'Table created.');
  const bulk = useManagementMutation((body: BulkTablePayload) => api.tableManagement.createBulk(body), [queryKeys.tables], 'Tables created.');
  const update = useManagementMutation(({ id, body }: { id: number; body: Partial<TablePayload> }) => api.tableManagement.update(id, body), [queryKeys.tables], 'Table updated.');
  const remove = useManagementMutation((id: number) => api.tableManagement.remove(id), [queryKeys.tables], 'Table deleted.');
  return { ...query, create, bulk, update, remove };
}

export function useUsersManagement() {
  const query = useQuery({ queryKey: queryKeys.users, queryFn: api.users.list });
  const create = useManagementMutation((body: CreateStaffPayload) => api.users.create(body), [queryKeys.users], 'Staff account created.');
  const update = useManagementMutation(({ id, body }: { id: number; body: UpdateStaffPayload }) => api.users.update(id, body), [queryKeys.users], 'Staff account updated.');
  return { ...query, create, update };
}

export function useRestaurantProfile() {
  const query = useQuery({ queryKey: ['restaurant-profile'], queryFn: api.auth.me });
  const update = useManagementMutation((body: { name: string; phone?: string; address?: string; location?: string; gst_number?: string; receipt_footer?: string; receipt_paper_width?: '58mm' | '80mm'; currency: string }) => api.auth.updateRestaurant(body), [['restaurant-profile']], 'Restaurant profile updated.');
  return { ...query, update };
}
