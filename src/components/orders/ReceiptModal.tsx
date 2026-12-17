'use client';
import { Receipt } from '@/components/orders/Receipt';
import { Button } from '@/components/ui/Button';
import { useReceiptPrint } from '@/hooks/useReceiptPrint';
import type { Bill } from '@/types/api';

export function ReceiptModal({ bill, onClose }: { bill: Bill; onClose: () => void }) {
  const { printNow, onFeedEnd } = useReceiptPrint();
  return (
    <div role="dialog" aria-modal="true" aria-label="Bill preview" className="fixed inset-0 z-30 grid place-items-center overflow-auto bg-[rgba(8,28,20,.72)] p-4 mob:p-4">
      <div className="w-[340px] max-w-full">
        <div className="relative z-[2] h-4 rounded-[10px] bg-[#0d2a1f]" />
        <div className="-mt-1 mx-2 overflow-hidden pb-2">
          <div onAnimationEnd={onFeedEnd} className="paper -translate-y-full animate-feed bg-white px-[18px] pb-7 pt-[18px] font-mono text-[14px] leading-[1.45] text-[#1b1b1b]">
            <Receipt bill={bill} />
          </div>
        </div>
        <div className="mt-[14px] flex gap-2">
          <Button className="flex-1" onClick={onClose}>Close</Button>
          <Button variant="primary" className="flex-1" onClick={printNow}>Print receipt</Button>
        </div>
      </div>
    </div>
  );
}
