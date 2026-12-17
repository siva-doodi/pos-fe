'use client';
import { useMemo, useState, type FormEvent } from 'react';
import { ManagementHeading, ManagementCard, ManagementModal, AddButton, ActionButtons, Field, inputClass, SearchBox } from './ManagementUI';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCategoriesManagement } from '@/hooks/useManagementData';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/client';
import { queryKeys } from '@/lib/queryKeys';
import type { Category } from '@/types/api';

export function CategoryManagement() {
  const { data: categories = [], isLoading, isError, create, update, remove } = useCategoriesManagement();
  const { data: items = [] } = useQuery({ queryKey: queryKeys.menu, queryFn: api.menuManagement.list });
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Category | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const busy = create.isPending || update.isPending || remove.isPending;
  const counts = useMemo(() => items.reduce<Record<number, number>>((acc, item) => { if (item.category_id) acc[item.category_id] = (acc[item.category_id] || 0) + 1; return acc; }, {}), [items]);
  const filtered = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  function startAdd() { setEditing(null); setName(''); setSortOrder(String(categories.length + 1)); setOpen(true); }
  function startEdit(category: Category) { setEditing(category); setName(category.name); setSortOrder(String(category.sort_order)); setOpen(true); }
  async function submit(e: FormEvent) { e.preventDefault(); const payload = { name: name.trim(), sort_order: Number(sortOrder) || 0 }; if (!payload.name) return; if (editing) await update.mutateAsync({ id: editing.id, body: payload }); else await create.mutateAsync(payload); setOpen(false); }
  async function deleteCategory(category: Category) { if ((counts[category.id] || 0) > 0) return; if (window.confirm(`Delete category “${category.name}”?`)) await remove.mutateAsync(category.id); }

  return <><ManagementHeading title="Categories" description="Organise your menu into clear sections such as Starters, Mains, Drinks and Desserts." action={<AddButton onClick={startAdd}>Add category</AddButton>}/>
    <ManagementCard><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-ink">All categories <span className="ml-1 rounded-full bg-gl px-2 py-0.5 text-xs text-g">{categories.length}</span></h2><p className="mt-1 text-xs text-mute">Categories are unique within your restaurant.</p></div><SearchBox value={search} onChange={setSearch} placeholder="Search categories"/></div>
      {isLoading ? <Spinner label="Loading categories"/> : isError ? <p className="py-8 text-center text-sm text-danger">Unable to load categories. Please refresh.</p> : filtered.length === 0 ? <EmptyState title="No categories found">Create your first category to start building your menu.</EmptyState> : <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-[13px]"><thead className="bg-[#f7faf8] text-[10px] uppercase tracking-wider text-mute"><tr><th className="rounded-l-lg px-3 py-3">Category name</th><th className="px-3 py-3">Menu items</th><th className="px-3 py-3">Display order</th><th className="rounded-r-lg px-3 py-3 text-right">Actions</th></tr></thead><tbody>{filtered.map((c) => <tr key={c.id} className="border-b border-line last:border-0"><td className="px-3 py-3 font-bold text-ink">{c.name}</td><td className="px-3 py-3 text-mute">{counts[c.id] || 0} items</td><td className="px-3 py-3 text-mute">{c.sort_order}</td><td className="px-3 py-2"><ActionButtons onEdit={() => startEdit(c)} onDelete={() => deleteCategory(c)} deleteDisabled={(counts[c.id] || 0) > 0}/></td></tr>)}</tbody></table></div>}
    </ManagementCard>
    <ManagementModal open={open} title={editing ? 'Edit category' : 'Add category'} description="Category details are saved to your restaurant account." onClose={() => setOpen(false)}><form onSubmit={submit} className="space-y-4"><Field label="Category name"><input autoFocus required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Starters" className={inputClass}/></Field><Field label="Display order"><input type="number" min="0" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className={inputClass}/></Field><div className="flex justify-end gap-2 pt-2"><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" type="submit" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Create category'}</Button></div></form></ManagementModal>
  </>;
}
