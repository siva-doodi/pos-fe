'use client';
import { useState, type FormEvent } from 'react';
import { ManagementHeading, ManagementCard, ManagementModal, AddButton, ActionButtons, Field, inputClass, selectClass, SearchBox } from './ManagementUI';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { useUsersManagement } from '@/hooks/useManagementData';
import type { User } from '@/types/api';

const newForm = { name: '', email: '', password: '', role: 'cashier' as 'cashier' | 'kitchen' };
export function UserManagement() {
  const { data = [], isLoading, isError, create, update } = useUsersManagement();
  const staff = data.filter((u) => u.role !== 'owner');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(newForm);
  const busy = create.isPending || update.isPending;
  const filtered = staff.filter((u) => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(search.toLowerCase()));
  function startAdd() { setEditing(null); setForm(newForm); setOpen(true); }
  function startEdit(user: User) { setEditing(user); setForm({ name: user.name, email: user.email, password: '', role: user.role === 'kitchen' ? 'kitchen' : 'cashier' }); setOpen(true); }
  async function submit(e: FormEvent) { e.preventDefault(); const name = form.name.trim(); if (!name) return; if (editing) { const body: { name: string; role: 'cashier' | 'kitchen'; password?: string } = { name, role: form.role }; if (form.password.trim()) body.password = form.password; await update.mutateAsync({ id: editing.id, body }); } else { if (!form.email.trim() || form.password.length < 6) return; await create.mutateAsync({ name, email: form.email.trim(), password: form.password, role: form.role }); } setOpen(false); }
  async function toggleActive(user: User) { await update.mutateAsync({ id: user.id, body: { is_active: !user.is_active } }); }

  return <><ManagementHeading title="Staff & users" description="Create cashier and kitchen accounts for your restaurant. Staff can only access the features allowed by their role." action={<AddButton onClick={startAdd}>Add staff user</AddButton>}/>
    <ManagementCard><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-ink">Your staff <span className="ml-1 rounded-full bg-gl px-2 py-0.5 text-xs text-g">{staff.length}</span></h2><p className="mt-1 text-xs text-mute">Owner account is managed separately and is not listed here.</p></div><SearchBox value={search} onChange={setSearch} placeholder="Search staff"/></div>
      {isLoading ? <Spinner label="Loading staff"/> : isError ? <p className="py-8 text-center text-sm text-danger">Unable to load staff. Please refresh.</p> : filtered.length === 0 ? <EmptyState title="No staff accounts yet">Add a cashier or kitchen account to give your team access.</EmptyState> : <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-[13px]"><thead className="bg-[#f7faf8] text-[10px] uppercase tracking-wider text-mute"><tr><th className="rounded-l-lg px-3 py-3">Name</th><th className="px-3 py-3">Email</th><th className="px-3 py-3">Role</th><th className="px-3 py-3">Status</th><th className="rounded-r-lg px-3 py-3 text-right">Actions</th></tr></thead><tbody>{filtered.map((u) => <tr key={u.id} className="border-b border-line last:border-0"><td className="px-3 py-3 font-bold text-ink">{u.name}</td><td className="px-3 py-3 text-mute">{u.email}</td><td className="px-3 py-3 capitalize text-ink">{u.role}</td><td className="px-3 py-3"><button type="button" onClick={() => toggleActive(u)} className={u.is_active ? 'rounded-full bg-[#e8f8ee] px-2.5 py-1 text-[11px] font-bold text-[#16834f]' : 'rounded-full bg-[#f1f3f2] px-2.5 py-1 text-[11px] font-bold text-mute'}>{u.is_active ? 'Active' : 'Inactive'}</button></td><td className="px-3 py-2"><ActionButtons onEdit={() => startEdit(u)}/></td></tr>)}</tbody></table></div>}
    </ManagementCard>
    <ManagementModal open={open} title={editing ? 'Edit staff user' : 'Add staff user'} description={editing ? 'Update the staff profile or optionally reset their password.' : 'Create a login for a cashier or kitchen team member.'} onClose={() => setOpen(false)}><form onSubmit={submit} className="space-y-3"><Field label="Full name"><input autoFocus required maxLength={100} value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} placeholder="Staff name" className={inputClass}/></Field>{!editing && <Field label="Email address"><input required type="email" maxLength={150} value={form.email} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} placeholder="staff@restaurant.com" className={inputClass}/></Field>}<Field label="Role"><select value={form.role} onChange={(e) => setForm((s) => ({ ...s, role: e.target.value as 'cashier' | 'kitchen' }))} className={selectClass}><option value="cashier">Cashier — orders and billing</option><option value="kitchen">Kitchen — kitchen tickets</option></select></Field><Field label={editing ? 'New password (leave blank to keep current)' : 'Password (minimum 6 characters)'}><input required={!editing} minLength={6} type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))} placeholder={editing ? 'Optional password reset' : 'At least 6 characters'} className={inputClass}/></Field><div className="flex justify-end gap-2 pt-2"><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" type="submit" disabled={busy || (!editing && form.password.length < 6)}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Create account'}</Button></div></form></ManagementModal>
  </>;
}
