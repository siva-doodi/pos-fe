'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useHeader } from '@/hooks/useHeader';
import { cn } from '@/lib/cn';
import { ManagementIcon } from '@/components/management/ManagementIcon';

const managementLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: 'settings' as const },
  { href: '/manage', label: 'Restaurant setup', icon: 'settings' as const },
  { href: '/manage/categories', label: 'Categories', icon: 'tags' as const },
  { href: '/manage/menu', label: 'Menu items', icon: 'utensils' as const },
  { href: '/manage/tables', label: 'Dining tables', icon: 'table' as const },
  { href: '/manage/users', label: 'Staff & users', icon: 'users' as const },
  { href: '/manage/profile', label: 'Restaurant profile', icon: 'settings' as const }
];

export function Header({ connected }: { connected: boolean }) {
  const h = useHeader(connected);
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  return <>
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-[10px]">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-[14px] px-5 py-[10px] mob:px-[14px] mob:py-[9px]">
        <div className="flex items-center gap-[10px] text-[19px] font-extrabold">
          {h.canManage && <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open restaurant management menu" aria-expanded={menuOpen} className="grid  place-items-center rounded-xl text-[#0a8f5d] text-ink transition hover:bg-bg"><ManagementIcon name="menu" size={20}/></button>}
          <span className="max-w-[40vw] truncate">{h.restaurantName}</span>
        </div>
        <nav aria-label="Screens" className="flex rounded-[11px] bg-bg p-[3px] mob:order-3 mob:w-full">
          {h.tabs.map((t) => <Link key={t.href} href={t.href} aria-current={t.active ? 'page' : undefined} className={cn('inline-flex items-center justify-center rounded-lg px-[18px] py-[7px] font-semibold mob:min-h-[40px] mob:flex-1', t.active ? 'bg-white text-g shadow-[0_1px_5px_rgba(10,60,40,.12)]' : 'text-mute')}>
            {t.label}{t.badge !== undefined && <b className="ml-[6px] rounded-full bg-g px-[7px] py-px text-[11px] text-white">{t.badge}</b>}
          </Link>)}
        </nav>
        <div className="ml-auto flex items-center gap-[7px] text-[12px] text-mute"><i className={cn('h-[7px] w-[7px] rounded-full', h.connected ? 'animate-pl bg-g' : 'bg-warn')}/><span suppressHydrationWarning>{h.status}</span></div>
        
        <button type="button" onClick={h.logout} className="rounded-lg px-2 py-1 text-[12px] font-semibold text-mute hover:bg-bg hover:text-ink">Sign out</button>
      </div>
    </header>

    {h.canManage && <>
      <div onClick={() => setMenuOpen(false)} className={cn('fixed inset-0 z-[60] bg-ink/45 transition-opacity duration-200', menuOpen ? 'visible opacity-100' : 'invisible pointer-events-none opacity-0')} aria-hidden="true"/>
      <aside aria-label="Restaurant management navigation" aria-hidden={!menuOpen} className={cn('fixed inset-y-0 left-0 z-[61] flex h-dvh w-[310px] max-w-[86vw] flex-col border-r border-line bg-white shadow-2xl transition-transform duration-300 ease-out', menuOpen ? 'translate-x-0' : '-translate-x-full')}>
        <div className="flex shrink-0 items-center justify-between border-b border-line bg-white p-5">
          <div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#17b97c] to-g2 font-bold text-white">{h.initial}</span><div className="min-w-0"><p className="truncate font-extrabold text-ink">{h.restaurantName}</p><p className="text-xs text-mute">Restaurant management</p></div></div>
          <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-lg text-mute hover:bg-bg"><ManagementIcon name="x" size={19}/></button>
        </div>
        <div className="px-5 pb-2 pt-5 text-[10px] font-extrabold uppercase tracking-[.16em] text-mute">Manage restaurant</div>
        <nav className="flex-1 space-y-1 overflow-y-auto bg-white px-3 pb-4">
          {managementLinks.map((item) => { const active = item.href === '/manage' ? pathname === '/manage' : pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href)); return <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1} aria-current={active ? 'page' : undefined} className={cn('flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition', active ? 'bg-gl text-g' : 'text-ink hover:bg-bg')}><ManagementIcon name={item.icon} size={18}/>{item.label}</Link>; })}
        </nav>
        <div className="shrink-0 border-t border-line bg-white p-4"><p className="px-2 text-[11px] text-mute">Only the restaurant owner can manage these settings.</p></div>
      </aside>
    </>}
  </>;
}
