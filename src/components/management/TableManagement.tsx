'use client';
import { useState, type FormEvent } from 'react';
import { ManagementHeading, ManagementCard, ManagementModal, AddButton, ActionButtons, Field, inputClass, SearchBox } from './ManagementUI';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { useTableManagement } from '@/hooks/useManagementData';
import type { DiningTable } from '@/types/api';

export function TableManagement() {
  const { data: tables = [], isLoading, isError, create, bulk, update, remove } = useTableManagement();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<DiningTable | null>(null);
  const [open, setOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [name, setName] = useState('');
  const [seats, setSeats] = useState('4');
  const [count, setCount] = useState('8');
  const [prefix, setPrefix] = useState('T');
  const busy = create.isPending || update.isPending || remove.isPending || bulk.isPending;
  const filtered = tables.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()));
  function startAdd() { setEditing(null); setName(''); setSeats('4'); setOpen(true); }
  function startEdit(table: DiningTable) { setEditing(table); setName(table.name); setSeats(String(table.seats)); setOpen(true); }
  async function submit(e: FormEvent) { e.preventDefault(); const body = { name: name.trim(), seats: Number(seats) }; if (!body.name || body.seats < 1) return; if (editing) await update.mutateAsync({ id: editing.id, body }); else await create.mutateAsync(body); setOpen(false); }
  async function submitBulk(e: FormEvent) { e.preventDefault(); const n = Number(count); if (!Number.isInteger(n) || n < 1 || n > 200) return; await bulk.mutateAsync({ count: n, prefix: prefix.trim() || 'T', seats: Number(seats) || 4 }); setBulkOpen(false); }
  async function deleteTable(table: DiningTable) { if (table.status !== 'free' || table.open_order_id) return; if (window.confirm(`Delete table ${table.name}?`)) await remove.mutateAsync(table.id); }

  return <><ManagementHeading title="Dining tables" description="Set up the tables in your restaurant. Tables with active orders cannot be deleted." action={<div className="flex gap-2"><Button onClick={() => { setBulkOpen(true); setCount('8'); setPrefix('T'); setSeats('4'); }}>Add multiple</Button><AddButton onClick={startAdd}>Add table</AddButton></div>}/>
    <ManagementCard><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-ink">All tables <span className="ml-1 rounded-full bg-gl px-2 py-0.5 text-xs text-g">{tables.length}</span></h2><p className="mt-1 text-xs text-mute">{tables.filter((t) => t.status === 'free').length} free · {tables.filter((t) => t.status === 'occupied').length} occupied</p></div><SearchBox value={search} onChange={setSearch} placeholder="Search tables"/></div>
      {isLoading ? <Spinner label="Loading tables"/> : isError ? <p className="py-8 text-center text-sm text-danger">Unable to load tables. Please refresh.</p> : filtered.length === 0 ? <EmptyState title="No tables found">Add your first dining table or create multiple tables at once.</EmptyState> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{filtered.map((t) => <article key={t.id} className="rounded-xl border border-line bg-white p-4"><div className="flex items-start justify-between gap-2"><div><p className="text-lg font-extrabold text-ink">{t.name}</p><p className="mt-1 text-xs text-mute">{t.seats} seats</p></div><span className={t.status === 'free' ? 'rounded-full bg-[#e8f8ee] px-2 py-1 text-[10px] font-bold text-[#16834f]' : 'rounded-full bg-[#fff5df] px-2 py-1 text-[10px] font-bold text-[#9a6508]'}>{t.status}</span></div>{t.open_order_id && <p className="mt-3 text-xs text-mute">{t.item_count} items · ₹{Number(t.total).toFixed(2)}</p>}<div className="mt-3 flex justify-end border-t border-line pt-2"><ActionButtons onEdit={() => startEdit(t)} onDelete={() => deleteTable(t)} deleteDisabled={t.status !== 'free' || !!t.open_order_id}/></div></article>)}</div>}
    </ManagementCard>
    <ManagementModal open={open} title={editing ? 'Edit table' : 'Add table'} description="Table names must be unique in your restaurant." onClose={() => setOpen(false)}><form onSubmit={submit} className="space-y-4"><Field label="Table name"><input autoFocus required maxLength={50} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. T1 or Family-1" className={inputClass}/></Field><Field label="Number of seats"><input required type="number" min="1" max="100" value={seats} onChange={(e) => setSeats(e.target.value)} className={inputClass}/></Field><div className="flex justify-end gap-2 pt-2"><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" type="submit" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Create table'}</Button></div></form></ManagementModal>
    <ManagementModal open={bulkOpen} title="Create multiple tables" description="Quickly create a numbered set of tables." onClose={() => setBulkOpen(false)}><form onSubmit={submitBulk} className="space-y-4"><Field label="Number of tables (max 200)"><input required type="number" min="1" max="200" value={count} onChange={(e) => setCount(e.target.value)} className={inputClass}/></Field><Field label="Table name prefix"><input maxLength={20} value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="T" className={inputClass}/></Field><Field label="Seats per table"><input required type="number" min="1" max="100" value={seats} onChange={(e) => setSeats(e.target.value)} className={inputClass}/></Field><p className="rounded-lg bg-bg px-3 py-2 text-xs text-mute">Example: prefix T and 8 tables creates T1, T2, ... T8 (numbering continues from your existing table count).</p><div className="flex justify-end gap-2 pt-2"><Button onClick={() => setBulkOpen(false)}>Cancel</Button><Button variant="primary" type="submit" disabled={busy}>{busy ? 'Creating...' : 'Create tables'}</Button></div></form></ManagementModal>
  </>;
}
