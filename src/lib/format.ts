const SYMBOLS: Record<string, string> = { INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED ' };
export const currencySymbol = (c?: string) => SYMBOLS[c ?? 'INR'] ?? `${c} `;
/** ₹740.00 (bill lines, totals) */
export const formatAmount = (n: number, c?: string) => `${currencySymbol(c)}${n.toFixed(2)}`;
/** ₹260 (dish cards: no decimals when whole) */
export const formatPrice = (n: number, c?: string) => `${currencySymbol(c)}${Number.isInteger(n) ? n : n.toFixed(2)}`;
export const formatClock = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
export const formatElapsed = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
export const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};
/** "5" -> "Table 5", "T1" stays "T1" */
export const tableLabel = (name: string) => (/^\d+$/.test(name) ? `Table ${name}` : name);
