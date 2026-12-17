import type { Bill } from '@/types/api';

const HTML_ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);
const money = (value: number, currency: string) => new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(value);

/** Opens a native print job in a hidden frame. No in-app receipt preview is shown. */
export function printReceipt(bill: Bill) {
  if (typeof window === 'undefined') return;
  const width = bill.restaurant.receipt_paper_width === '58mm' ? '58mm' : '80mm';
  const rows = bill.items.map((item) => `<div class="line"><span>${item.quantity} × ${escapeHtml(item.name)}</span><b>${money(item.amount, bill.restaurant.currency)}</b></div>`).join('');
  const address = [bill.restaurant.address, bill.restaurant.location].filter(Boolean).map(escapeHtml).join('<br>');
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Receipt ${escapeHtml(bill.bill_no)}</title><style>
    @page{size:${width} auto;margin:2mm}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#000;font-family:Arial,sans-serif;font-size:11px;line-height:1.35}.receipt{width:100%;padding:1mm}.center{text-align:center}.name{font-size:17px;font-weight:800;letter-spacing:.3px;margin:0 0 4px}.muted{font-size:10px}.rule{border:0;border-top:1px dashed #444;margin:7px 0}.line{display:flex;justify-content:space-between;gap:5px;margin:4px 0;align-items:flex-start}.line span{flex:1;overflow-wrap:anywhere}.line b{white-space:nowrap}.meta{display:flex;justify-content:space-between;gap:4px}.total{font-size:15px;font-weight:800}.footer{margin-top:9px;text-align:center;white-space:pre-wrap}.offline{font-weight:800;border:1px dashed #333;padding:4px;margin:6px 0;text-align:center}
    @media print{html,body{width:${width};}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
  </style></head><body><main class="receipt"><header class="center"><h1 class="name">${escapeHtml(bill.restaurant.name)}</h1>${address ? `<div>${address}</div>` : ''}${bill.restaurant.phone ? `<div>${escapeHtml(bill.restaurant.phone)}</div>` : ''}${bill.restaurant.gst_number ? `<div>GSTIN: ${escapeHtml(bill.restaurant.gst_number)}</div>` : ''}</header><hr class="rule"><div class="meta"><span>${escapeHtml(bill.table || 'Takeaway')}</span><b>${bill.bill_no < 0 ? `OFFLINE-${Math.abs(bill.bill_no).toString().slice(-6)}` : `Bill #${bill.bill_no}`}</b></div><div>${escapeHtml(new Date(bill.date).toLocaleString('en-IN'))}</div>${bill.offline_copy || bill.bill_no < 0 ? '<div class="offline">OFFLINE COPY · SYNC PENDING</div>' : ''}<hr class="rule">${rows}<hr class="rule"><div class="line total"><span>TOTAL</span><b>${money(bill.total, bill.restaurant.currency)}</b></div><hr class="rule"><div class="footer">${escapeHtml(bill.restaurant.receipt_footer || 'Thank you, visit again!')}</div></main><script>window.onload=()=>{setTimeout(()=>{window.focus();window.print();},250)};window.onafterprint=()=>setTimeout(()=>window.close(),300);</script></body></html>`;
  const frame = document.createElement('iframe');
  frame.title = 'Receipt print';
  frame.setAttribute('aria-hidden', 'true');
  frame.style.position = 'fixed'; frame.style.right = '0'; frame.style.bottom = '0'; frame.style.width = '1px'; frame.style.height = '1px'; frame.style.opacity = '0'; frame.style.pointerEvents = 'none'; frame.style.border = '0';
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc) { frame.remove(); throw new Error('The browser could not prepare the receipt printer.'); }
  doc.open(); doc.write(html); doc.close();
  window.setTimeout(() => frame.remove(), 60000);
}
