'use client';
import type { ReactNode } from 'react';
import { ManagementIcon } from './ManagementIcon';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

export function ManagementHeading({ eyebrow = 'RESTAURANT MANAGEMENT', title, description, action }: { eyebrow?: string; title: string; description: string; action?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="mb-1 text-[10px] font-extrabold tracking-[.16em] text-g">{eyebrow}</p><h1 className="text-[26px] font-extrabold tracking-tight text-ink mob:text-[22px]">{title}</h1><p className="mt-1 max-w-2xl text-[13px] text-mute">{description}</p></div>{action}</div>;
}

export function ManagementCard({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn('rounded-2xl border border-line bg-white p-4 shadow-[0_5px_20px_rgba(16,35,27,.035)] mob:p-3', className)}>{children}</section>;
}

export function ManagementModal({ open, title, description, onClose, children }: { open: boolean; title: string; description?: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-ink/45 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section role="dialog" aria-modal="true" aria-label={title} className="my-auto max-h-[92dvh] w-full max-w-[520px] overflow-y-auto rounded-2xl border border-line bg-white shadow-2xl"><div className="sticky top-0 z-10 flex items-start justify-between border-b border-line bg-white px-5 py-4"><div><h2 className="text-[17px] font-extrabold text-ink">{title}</h2>{description && <p className="mt-1 text-xs text-mute">{description}</p>}</div><button type="button" onClick={onClose} aria-label="Close dialog" className="grid h-8 w-8 place-items-center rounded-lg text-mute hover:bg-bg"><ManagementIcon name="x" size={18}/></button></div><div className="p-5">{children}</div></section></div>;
}

export function SearchBox({ value, onChange, placeholder = 'Search...' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <label className="flex h-10 min-w-[190px] items-center gap-2 rounded-xl border border-line bg-white px-3 text-mute"><ManagementIcon name="search" size={16}/><input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-mute"/></label>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-[12px] font-semibold text-mute">{label}</span>{children}</label>;
}

export const inputClass = 'h-10 w-full rounded-[10px] border border-line bg-white px-3 text-[13px] text-ink outline-none transition placeholder:text-mute/70 focus:border-g focus:ring-2 focus:ring-g/15';
export const selectClass = inputClass;

export function ActionButtons({ onEdit, onDelete, deleteDisabled = false }: { onEdit: () => void; onDelete?: () => void; deleteDisabled?: boolean }) {
  return <div className="flex items-center justify-end gap-1"><button type="button" onClick={onEdit} title="Edit" className="grid h-8 w-8 place-items-center rounded-lg text-mute hover:bg-gl hover:text-g"><ManagementIcon name="pencil" size={15}/></button>{onDelete && <button type="button" onClick={onDelete} disabled={deleteDisabled} title={deleteDisabled ? 'Cannot delete while in use' : 'Delete'} className="grid h-8 w-8 place-items-center rounded-lg text-mute hover:bg-red-50 hover:text-danger disabled:cursor-not-allowed disabled:opacity-30"><ManagementIcon name="trash" size={15}/></button>}</div>;
}

export function AddButton({ children = 'Add new', onClick }: { children?: ReactNode; onClick: () => void }) {
  return <Button variant="primary" onClick={onClick} className="inline-flex items-center gap-2 px-3"><ManagementIcon name="plus" size={16}/>{children}</Button>;
}

export function TableHeader({ children }: { children: ReactNode }) {
  return <thead className="bg-[#f7faf8] text-[10px] font-extrabold uppercase tracking-wider text-mute"><tr>{children}</tr></thead>;
}
