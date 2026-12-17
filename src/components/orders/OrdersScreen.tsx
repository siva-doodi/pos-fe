'use client';
import { TablePicker } from '@/components/orders/TablePicker';
import { CategoryChips } from '@/components/orders/CategoryChips';
import { MenuSections } from '@/components/orders/MenuSections';
import { BillPanel } from '@/components/orders/BillPanel';
import { MobileBillBar } from '@/components/orders/MobileBillBar';
import { SetupNotice } from '@/components/orders/SetupNotice';
import { useOrdersScreen } from '@/hooks/useOrdersScreen';
import { useScrollTo } from '@/hooks/useScrollTo';
import { useAuth } from '@/hooks/useAuth';
import type { OrdersInitialData } from '@/lib/server/loaders';
import { useOfflineSync } from '@/hooks/useOfflineSync';

/** Composition only: all state and logic lives in useOrdersScreen / useBill. */
export function OrdersScreen({ initial }: { initial: OrdersInitialData }) {
  const s = useOrdersScreen(initial);
  const offline = useOfflineSync();
  const { user } = useAuth();
  const { ref: billRef, scroll: scrollToBill } = useScrollTo<HTMLElement>();
  const b = s.bill;

  if (!s.hasTables || !s.hasMenu) return <SetupNotice hasTables={s.hasTables} hasMenu={s.hasMenu} canManage={user.role === 'owner'} />;
  return (
    <>
      <div role="status" aria-live="polite" className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-[12px] font-semibold ${!offline.online || offline.syncError ? 'border-amber-200 bg-amber-50 text-amber-900' : offline.pendingCount ? 'border-blue-200 bg-blue-50 text-blue-900' : 'border-emerald-200 bg-emerald-50 text-emerald-900'}`}>
        <span>{!offline.online ? 'OFFLINE — Menu and tables are using this device’s saved copy. Billing, kitchen actions and receipts are saved locally and will sync when the server is reachable.' : offline.syncError ? `Sync paused: ${offline.syncMessage}` : offline.pendingCount ? `Connected — ${offline.pendingCount} offline action(s) waiting to sync.` : 'ONLINE — POS server is reachable. All saved actions are synchronized.'}</span>
        <span className="flex items-center gap-3">
          {offline.syncing && <span>Syncing…</span>}
          {offline.pendingCount > 0 && <button type="button" onClick={() => void offline.syncNow(true)} disabled={offline.syncing || !offline.online} className="underline underline-offset-2 disabled:opacity-50">{offline.syncError ? 'Retry sync' : 'Sync now'}</button>}
        </span>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_310px] items-start gap-[18px] tab:grid-cols-[minmax(0,1fr)_290px] mob:grid-cols-[minmax(0,1fr)]">
        <div>
          <TablePicker tables={s.tables} selectedId={s.selectedTableId} onSelect={s.selectTable} />
          <CategoryChips chips={s.chips} active={s.filter} onChange={s.setFilter} />
          <MenuSections sections={s.sections} qtyByDish={b.qtyByDish} currency={s.currency} onChange={b.adjust} />
        </div>
        <BillPanel
          ref={billRef}
          lineCount={b.lineCount} subtitle={b.subtitle} lines={b.lines} total={b.total} currency={s.currency}
          loading={b.isLoading} busy={b.busy} canSend={b.pending > 0}
          onClear={b.clear} onSend={b.send} onPrint={b.print} onPay={b.pay}
        />
      </div>
      <MobileBillBar label={b.label} count={b.count} total={b.total} currency={s.currency} onClick={scrollToBill} />
    </>
  );
}
