import type { Category, MenuItem } from '@/types/api';
import { themeAt } from '@/lib/constants';

export type CategoryFilter = number | 'none' | 'all';
export interface MenuSection { id: number | 'none'; title: string; count: number; theme: { a: string; t: string }; dishes: MenuItem[] }

export function buildSections(categories: Category[], menu: MenuItem[], filter: CategoryFilter): MenuSection[] {
  const cats = [...categories].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  const all: Omit<MenuSection, 'count'>[] = cats.map((c, i) => ({
    id: c.id, title: c.name, theme: themeAt(i), dishes: menu.filter((m) => m.category_id === c.id)
  }));
  const orphans = menu.filter((m) => m.category_id == null || !cats.some((c) => c.id === m.category_id));
  if (orphans.length) all.push({ id: 'none', title: 'Other', theme: themeAt(cats.length), dishes: orphans });
  return all
    .filter((s) => s.dishes.length > 0 && (filter === 'all' || s.id === filter))
    .map((s) => ({ ...s, count: s.dishes.length }));
}

export const buildChips = (sections: MenuSection[], total: number) => [
  { id: 'all' as CategoryFilter, label: 'All', count: total },
  ...sections.map((s) => ({ id: s.id as CategoryFilter, label: s.title, count: s.count }))
];
