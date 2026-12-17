# Restaurant POS - Frontend (Next.js 14 + Tailwind CSS)

Pixel-for-pixel port of the approved POS design (green and white, compact dish cards, slim bill panel,
kitchen board, receipt preview) on top of the `pos-backend` API. Server-side rendered, real-time, fully typed.

## Run
```bash
cp .env.example .env.local      # point to your backend
npm install
npm run dev                     # http://localhost:3000
```
Start the backend first (see its README). Demo logins (password `password123`):
`owner@bluebell.com`, `cashier@bluebell.com`, `kitchen@bluebell.com`. New restaurants can register at `/register`.

Production: `npm run build && npm start` (or `docker build` with `--build-arg NEXT_PUBLIC_API_URL=...`).

## Architecture (where logic lives)
| Layer | Folder | Rule |
|---|---|---|
| Pages | `src/app/**/page.tsx` | Only compose: call a server loader, render a screen. No logic. |
| Components | `src/components/**` | Presentational: props in, JSX out. No fetching, no business rules. |
| Hooks | `src/hooks/**` | All client logic: state, mutations, optimistic updates, realtime, forms. |
| Services | `src/services/**` | One file per API area. Pure functions over an axios instance, return unwrapped data. |
| HTTP | `src/lib/http/**` | axios factory: auth header, retries, error normalisation, 401 handling. |
| Server helpers | `src/lib/server/**` | SSR session + data loaders (server only). |
| Pure helpers | `src/lib/*.ts` | Formatting, validators, bill maths, menu grouping, query keys. |

```
src/
  app/            routes: (auth)/login, register   (pos)/orders, kitchen   error, global-error, not-found, loading
  components/     ui/  layout/  auth/  orders/  kitchen/
  hooks/          useBill, useOrdersScreen, useKitchenBoard, useRealtime, useForm, useHeader ...
  services/       authService, menuService, tableService, orderService, kitchenService (+ index factory)
  lib/            http/ server/ auth/  errors.ts  format.ts  validators.ts  bill.ts  menu.ts  queries.ts ...
  providers/      Toast, Query, Auth
  context/        Toast, Auth contexts
  types/          api.ts
  middleware.ts   cookie + role redirects
```

## Error handling
- **Every HTTP failure becomes an `AppError`** (`lib/errors.ts`): network down, timeout, 400/422 validation,
  401, 403, 404, 409 conflict, 429, 5xx, cancelled. 5xx details are never shown to users.
- **Retries:** GET requests retry twice on network/timeout/502-504 with backoff.
- **401:** token cleared and user sent to `/login?expired=1` (not for login/register calls).
- **Mutations** (add dish, send, pay ...) show a toast automatically on failure; optimistic updates are re-synced from the server.
- **SSR:** if the API is down the page shows a friendly message with "Try again"; unexpected errors hit `error.tsx` / `global-error.tsx`.
- **Forms:** client validation + server errors mapped to fields (e.g. duplicate email) or a form banner.
- **Realtime:** Socket.IO reconnects automatically and re-syncs data after a reconnect; header shows live/offline.
- **Roles:** cashier sees Orders, kitchen sees Kitchen, owner sees both (middleware redirect + server guard + API).

## Behaviour notes
- A bill is created on the first dish for a table, so browsing tables never creates empty bills.
- Taps on a table run in order and update instantly (optimistic), then reconcile with the server.
- "Print bill" logs the print through the API, shows the receipt, then opens the browser print dialog (80mm layout).
- The JWT is stored in a cookie readable by JS so axios and Socket.IO can send it (SameSite=Lax). For a stricter setup,
  move it to an httpOnly cookie behind a Next.js route handler proxy.
- Managing tables, categories and dishes is done through the API / Swagger today (the POS screen shows a setup hint when empty).

## Restaurant management (owner)

After registering a new restaurant, the owner is sent to `/manage` to finish setup. The owner-only management area includes:

- `/manage/profile` — update restaurant name, phone, address and currency (`PUT /api/auth/me`).
- `/manage/categories` — create, edit, list and delete categories (`/api/categories`). A category with menu items is protected from deletion in the UI until those items are moved or removed.
- `/manage/menu` — create, edit and delete menu items, including category, description, price, veg/non-veg and availability (`/api/menu`). Availability can be toggled without deleting a dish.
- `/manage/tables` — create, edit and delete tables, plus bulk-create numbered tables (`/api/tables`, `/api/tables/bulk`). Tables with an active order cannot be deleted from the UI.
- `/manage/users` — create cashier/kitchen accounts, edit their names/roles, reset passwords and activate/deactivate accounts (`/api/users`). The backend currently exposes deactivation rather than a hard-delete endpoint for staff accounts.

Management requests use the existing authenticated Axios client and React Query cache. The backend scopes category, menu, table and staff operations to the restaurant ID in the verified JWT; the frontend does not send a restaurant ID for these writes. Only owner sessions can open the management routes, and the backend independently enforces owner permissions for writes.

### New restaurant setup

1. Register using the restaurant registration page.
2. The new owner is redirected to `/manage`.
3. Create categories first, then add menu items.
4. Add dining tables (single or bulk).
5. Optionally create cashier and kitchen staff accounts.
6. Open Orders to start taking orders.

Note: The backend has no hard-delete API for users. Use the Active/Inactive control to revoke staff access. If a menu item or table has historical order references, the database may reject permanent deletion; use availability/status controls where appropriate.
