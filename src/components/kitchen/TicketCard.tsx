import { cn } from '@/lib/cn';
import { tableLabel } from '@/lib/format';
import type { KitchenTicket } from '@/types/api';

export type TicketView = KitchenTicket & { timer: string; late: boolean; action: string };
const LEVEL = { new: 1, cooking: 2, ready: 3, done: 3 } as const;
const TONE = { new: 'bg-info', cooking: 'bg-warn', ready: 'bg-g', done: 'bg-g' } as const;

export function TicketCard({ ticket, pending, onAdvance }: { ticket: TicketView; pending: boolean; onAdvance: () => void }) {
  const s = ticket.status;
  return (
    <article className={cn(
      'flex animate-ticket-in flex-col rounded-[18px] border border-t-[6px] border-line bg-white shadow-[0_2px_6px_rgba(10,60,40,.06)]',
      s === 'new' ? 'border-t-info' : s === 'cooking' ? 'border-t-warn' : 'border-t-g'
    )}>
      <div className="flex items-center justify-between px-4 pb-1 pt-[14px]">
        <h3 className="text-[20px] font-extrabold">{tableLabel(ticket.table?.name ?? `#${ticket.order_id}`)}</h3>
        <span className={cn('font-mono text-[19px] font-bold', ticket.late ? 'text-danger' : 'text-mute')} suppressHydrationWarning>{ticket.timer}</span>
      </div>
      <div className="flex gap-[6px] px-4 pb-2 pt-1" aria-hidden>
        {[0, 1, 2].map((i) => <i key={i} className={cn('h-[5px] flex-1 rounded-full', i < LEVEL[s] ? TONE[s] : 'bg-line')} />)}
      </div>
      <ul className="m-0 flex-1 list-none px-4 pb-3 pt-1">
        {ticket.items.map((i) => (
          <li key={i.id} className="py-1 text-[16px]"><b className="inline-block min-w-[34px] text-g">{i.quantity}×</b>{i.name}</li>
        ))}
      </ul>
      <button
        type="button"
        disabled={pending}
        onClick={onAdvance}
        className={cn(
          'mx-4 mb-4 min-h-[46px] rounded-[13px] font-bold text-white transition disabled:opacity-60',
          s === 'new' ? 'bg-info' : s === 'cooking' ? 'bg-warn text-[#3a2300]' : 'bg-g'
        )}
      >
        {ticket.action}
      </button>
    </article>
  );
}
