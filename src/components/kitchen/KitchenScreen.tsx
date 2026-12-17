'use client';
import { TicketCard } from '@/components/kitchen/TicketCard';
import { useKitchenBoard } from '@/hooks/useKitchenBoard';
import type { KitchenInitialData } from '@/lib/server/loaders';

export function KitchenScreen({ initial }: { initial: KitchenInitialData }) {
  const board = useKitchenBoard(initial.tickets);
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-[14px]">
      {board.tickets.length === 0 ? (
        <div className="col-span-full py-20 text-center text-mute">No open tickets. New orders appear here the moment they are sent.</div>
      ) : board.tickets.map((t) => (
        <TicketCard key={t.id} ticket={t} pending={board.advancingId === t.id} onAdvance={() => board.advance(t.id)} />
      ))}
    </div>
  );
}
