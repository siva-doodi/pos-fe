/** Opens the native browser print dialog for the 80 mm receipt. */
export function useReceiptPrint() {
  const printNow = () => {
    try { window.print(); } catch { /* The user can still use the browser print shortcut. */ }
  };
  return { printNow, onFeedEnd: printNow };
}
