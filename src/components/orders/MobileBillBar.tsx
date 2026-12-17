import { formatAmount } from '@/lib/format';
interface Props { label: string; count: number; total: number; currency: string; onClick: () => void }
export function MobileBillBar({ label, count, total, currency, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-[calc(12px+env(safe-area-inset-bottom,0px))] left-3 right-3 z-[15] hidden items-center justify-between gap-[10px] rounded-2xl bg-g px-[18px] py-[13px] font-bold text-white shadow-[0_12px_26px_rgba(10,143,93,.4)] mob:flex"
    >
      <span>View bill · {label} · {count} items</span>
      <b className="text-[18px] font-extrabold">{formatAmount(total, currency)}</b>
    </button>
  );
}
