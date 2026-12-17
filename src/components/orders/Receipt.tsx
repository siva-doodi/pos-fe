import type { Bill } from '@/types/api';
import { formatAmount, formatDateTime } from '@/lib/format';

const Row = ({ left, right, bold }: { left: string; right: string; bold?: boolean }) => (
  <div className={`flex justify-between gap-2 ${bold ? 'text-[17px] font-bold' : ''}`}><span>{left}</span><span>{right}</span></div>
);
const Rule = () => <hr className="my-2 border-0 border-t border-dashed border-[#777]" />;

export function Receipt({ bill }: { bill: Bill }) {
  const r = bill.restaurant;
  return (
    <>
      <h3 className="text-center text-[24px] font-extrabold">{r.name.toUpperCase()}</h3>
      {(r.address || r.location || r.phone || r.gst_number) && <div className="text-center">{r.address}{r.address && r.location ? <br /> : null}{r.location}{(r.address || r.location) && r.phone ? <br /> : null}{r.phone}{r.gst_number ? <><br />GSTIN: {r.gst_number}</> : null}</div>}
      <Rule />
      <Row left={bill.table ?? '-'} right={bill.bill_no < 0 ? `OFFLINE-${String(Math.abs(bill.bill_no)).slice(-6)}` : `Bill #${bill.bill_no}`} />
      {(bill.offline_copy || bill.bill_no < 0) && <p className="my-2 text-center text-[11px] font-bold">OFFLINE COPY · SYNC PENDING</p>}
      <div>{formatDateTime(bill.date)}</div>
      <Rule />
      {bill.items.map((i, n) => <Row key={n} left={`${i.quantity} × ${i.name}`} right={i.amount.toFixed(2)} />)}
      <Rule />
      <Row bold left="TOTAL" right={formatAmount(bill.total, r.currency)} />
      <Rule />
      <div className="text-center">{r.receipt_footer || 'Thank you, visit again!'}</div>
    </>
  );
}
