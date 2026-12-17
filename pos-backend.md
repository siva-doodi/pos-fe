# Restaurant POS — Offline mode

This bundle contains the updated Next.js frontend and Express/Sequelize backend.

## What works without internet

After the user has signed in and opened the Orders screen while connected, the same browser/device caches the restaurant catalog (categories, menu, tables), all open bills, the Orders app shell and the required Next.js static assets.

When the internet or API connection is lost, the Orders screen can:

- Add and remove menu quantities.
- Clear unsent items.
- Mark items as sent to the kitchen locally.
- Prepare and print an 80 mm receipt through the browser print dialog.
- Record a cash payment locally and free the table in the local screen.
- Keep all changes in IndexedDB, even if the tab is refreshed (the authenticated Orders shell is cached for that signed-in user).

The status bar shows whether the browser is offline, actions are waiting, or sync has paused because of a conflict. When the connection returns, the queue retries automatically while the Orders page is open and can also be retried with **Sync now**. If the browser was closed during the outage, the queue syncs when the user next opens the app; it does not run a background database sync while the browser is fully closed.

## Install / update

1. Replace your frontend and backend folders with the folders in this bundle, or copy the changed files into your existing repositories.
2. In the backend folder, confirm the existing `.env` database settings are correct.
3. Run the new database migrations:

   ```bash
   npm install
   npm run migrate
   ```

   The migrations add `orders.client_order_id` and create `offline_sync_actions`. If you use the supplied SQL schema instead of migrations, the MySQL and PostgreSQL schema files have also been updated.
4. In the frontend folder, install and build as usual:

   ```bash
   npm install
   npm run build
   npm start
   ```
5. Deploy the frontend over **HTTPS** (or use `localhost` during development). Service Workers require a secure context.
6. Sign in, open `/orders` while connected, and wait for the page to finish loading. Keep the same browser profile and device for offline use.
7. Configure the operating system/browser printer settings for your 80 mm thermal printer. The app opens the browser print dialog; it does not silently write raw ESC/POS data to a USB printer.

## How synchronization works

- Local drafts and actions are stored in IndexedDB and scoped by restaurant and signed-in user.
- Offline-created orders receive a client-generated order ID. Every queued action receives a unique action ID.
- `POST /api/orders/offline-sync` processes actions in order, in a database transaction, using the restaurant from the authenticated JWT.
- The backend stores action IDs in `offline_sync_actions`. Retrying after a lost response is safe: an action already committed is skipped instead of adding the item, ticket, print log or payment twice.
- Offline item name and price snapshots are sent to the backend. This prevents a menu price change during the outage from changing the price on the stored bill.
- The original local kitchen-send, print and payment timestamps are retained when the queue syncs.
- A successfully synced local order is mapped to its real database order ID and bill number.

## Important operating limits

- Open the Orders screen at least once while online before expecting offline mode to work. If browser storage is disabled/cleared, the cached app or local queue is unavailable.
- Do not use offline mode in Incognito/private browsing or on a shared/public computer. Sign-out clears the cached authenticated Orders page; pending IndexedDB actions remain scoped to the original user and require that same user to sign in again before they can sync.
- Offline mode is per device. A kitchen screen on another device will receive queued tickets only after synchronization. This does not make the separate kitchen screen independently offline-capable.
- Use one terminal per table while disconnected. If another terminal opens a bill for a table while this terminal is offline, synchronization pauses with a conflict rather than silently merging two bills. Resolve the bill conflict and retry. If a menu item is deleted from the database before its queued offline item syncs, restore that menu item and retry; the queue is retained rather than dropping the sale.
- The current offline payment path records **cash** only. Card/UPI provider verification requires a live connection and is not performed offline.
- The receipt prints locally, but the final database bill number is assigned after sync. Offline receipts are clearly marked `OFFLINE COPY · SYNC PENDING`.
- The computer and printer must remain powered on and connected. Browser print dialogs still require the user to choose/confirm the printer.
- This change does not make the backend or a second POS terminal available without a network connection. It makes the already-loaded Orders terminal resilient and synchronizes its queued operations when the server is reachable again.

## Offline table selection fix (latest)
The Orders screen now waits for the selected table's IndexedDB draft to finish restoring before deciding that the bill is missing. It also reuses an already-loaded open-order snapshot from the client query cache / initial page data and persists that snapshot locally before applying a change. This prevents a fast tap immediately after selecting an occupied table from failing during the IndexedDB hydration race.
