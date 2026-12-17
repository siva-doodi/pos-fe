# Restaurant POS — Offline, PWA and receipt printing

## What changed

- Online-to-offline billing now recovers an already-loaded open order from the server-rendered order snapshot or IndexedDB before attempting a network request. Network failures during open-order retrieval are handled without discarding the local bill.
- All five POS billing mutations use TanStack Query `networkMode: always`, so the local mutation handler is not paused by TanStack Query when the connection changes from online to offline. This was a key online-to-offline transition fix.
- The Orders status banner checks the backend `/health` endpoint every 8 seconds. This is more reliable than `navigator.onLine` alone and displays OFFLINE when the API cannot be reached.
- Pending actions continue to use the existing IndexedDB queue and idempotent `/api/orders/offline-sync` endpoint.
- The in-app receipt preview was removed from the print action. A hidden print frame formats the receipt and opens the operating-system/browser print dialog directly.
- Receipt settings are saved per restaurant: location/branch, GSTIN, footer and 58 mm / 80 mm paper width.
- PWA manifest, app icons and Apple web-app metadata are included for Chrome/Android installation.

## Backend deployment

1. Back up the production database.
2. Deploy the backend source.
3. Run `npm install` if dependencies changed, then `npm run migrate`. This adds `location`, `gst_number`, `receipt_footer`, and `receipt_paper_width` to `restaurants`.
4. Restart the backend.
5. Confirm `https://YOUR-API-DOMAIN/health` returns `{\"status\":\"ok\"}`.

## Frontend deployment

1. Set `NEXT_PUBLIC_API_URL=https://YOUR-API-DOMAIN/api`.
2. Set `NEXT_PUBLIC_SOCKET_URL=https://YOUR-API-DOMAIN`.
3. Deploy the frontend over HTTPS.
4. On each POS device, open Orders online once, sign in, wait for the menu/tables and existing open bills to load, then allow the service worker to finish caching assets.
5. After a new deployment, open the app once while online so Chrome can install the updated service worker.

## Test online-to-offline transition

1. Open Orders while online and wait until the menu, tables and open bill have loaded.
2. Select an occupied table and confirm its current bill is visible.
3. Disconnect Wi-Fi/internet without closing the app. The banner should switch to OFFLINE after the health probe times out (up to about 8 seconds, or sooner on a browser offline event).
4. Add/remove menu items, clear unsent items, send to kitchen, print a receipt and record payment. These changes are stored in IndexedDB.
5. Reconnect. The app checks `/health`, then uploads queued actions to the authenticated restaurant. Check the pending-action count reaches zero.

**Offline safety:** Existing occupied bills can only be edited offline if their details were loaded and cached on that device before disconnection. If a table's existing bill was never loaded on that device, reconnect and open it once before relying on offline billing. Avoid opening the same table on multiple offline devices; the backend rejects conflicting offline opens rather than merging bills silently.

## Printer setup (KP307-UEWB and other thermal printers)

This web app uses the standard browser/operating-system print interface, not a printer-specific driver. Install the printer in the operating system first:

- **USB:** connect the printer and install the manufacturer/compatible ESC-POS Windows driver. Print a Windows test page.
- **Wi-Fi/LAN:** connect printer and PC/tablet to the same network, add the printer by its IP address in the OS, and install its driver. Internet access is not required for local LAN printing.
- **Bluetooth:** pair the printer with the device and install/enable the OS print service/driver. Browser printing only sees printers exposed by the operating system.
- **Chrome print dialog:** select the installed KP307 printer, choose 80 mm paper (or 58 mm if configured), set margins to None/Minimum where supported, and disable browser headers/footers. Save the printer preference in the OS/browser if available.

The receipt width is configured in **Manage → Restaurant profile → Thermal paper width**. The current receipt format supports 58 mm and 80 mm roll widths. The OS printer driver must use the matching roll size.

**Browser limitation:** A normal website/PWA cannot silently discover or print directly to every USB, Wi-Fi or Bluetooth printer. Browsers require the native print dialog for security. This update removes the app's own preview screen, but the browser/OS print dialog may still appear. Fully silent printing requires a separately installed local print bridge (for example QZ Tray on desktop) or a native Android wrapper/print service; it cannot be guaranteed by web code alone.

## Install on mobile

- **Android Chrome:** open the HTTPS POS URL → Chrome menu → Install app / Add to Home screen.
- **iPhone/iPad Safari:** Share → Add to Home Screen. iOS PWA printing and background sync capabilities differ from desktop Chrome; test the specific printer/OS combination.

## Validation notes

The source was syntax-checked for backend JavaScript and the service worker. A full Next.js typecheck/production build and real printer/offline browser test require installing dependencies and running against your deployed database/device. Do not treat the archive as a substitute for testing the actual KP307 driver and network setup.
