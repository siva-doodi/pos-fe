
/* Restaurant POS PWA cache.
 * Authenticated Orders shell is cached separately for each restaurant/user.
 * API responses and other authenticated pages are never cached.
 */

const ASSET_CACHE = 'restaurant-pos-assets-v2';
const META_CACHE = 'restaurant-pos-meta-v1';
const META_KEY = '/active-scope';
const PRIVATE_PREFIX = 'restaurant-pos-private-v3-scope-';

function isValidId(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function privateCacheName(restaurantId, userId) {
  return `${PRIVATE_PREFIX}${restaurantId}-user-${userId}`;
}

async function activePrivateCache() {
  const meta = await caches.open(META_CACHE);
  const response = await meta.match(META_KEY);

  if (!response) return null;

  const scope = (await response.text()).trim();

  if (!/^\d+-user-\d+$/.test(scope)) return null;

  return caches.open(`${PRIVATE_PREFIX}${scope}`);
}

async function cacheOrdersPage() {
  try {
    const response = await fetch('/orders', {
      credentials: 'same-origin',
      cache: 'no-store',
    });

    if (
      !response.ok ||
      !response.headers.get('content-type')?.includes('text/html')
    ) {
      return;
    }

    const html = await response.clone().text();

    if (!html.includes('data-pos-offline-shell="true"')) return;

    const cache = await activePrivateCache();

    if (cache) {
      await cache.put('/orders', response);
    }
  } catch {
    // Keep the previously cached Orders page.
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
  const data = event.data || {};

  // Set the active restaurant and user scope after authentication.
  if (
    data.type === 'SET_USER_SCOPE' &&
    isValidId(data.userId) &&
    isValidId(data.restaurantId)
  ) {
    event.waitUntil((async () => {
      const cacheName = privateCacheName(
        data.restaurantId,
        data.userId
      );

      const names = await caches.keys();

      // Remove previous private page caches belonging to another scope.
      await Promise.all(
        names
          .filter(
            (name) =>
              name.startsWith('restaurant-pos-private-') &&
              name !== cacheName
          )
          .map((name) => caches.delete(name))
      );

      const meta = await caches.open(META_CACHE);

      await meta.put(
        META_KEY,
        new Response(
          `${data.restaurantId}-user-${data.userId}`
        )
      );

      await cacheOrdersPage();
    })());
  }

  // Clear private page cache when the user logs out.
  if (data.type === 'CLEAR_PRIVATE_CACHE') {
    event.waitUntil((async () => {
      const names = await caches.keys();

      await Promise.all(
        names
          .filter(
            (name) =>
              name.startsWith('restaurant-pos-private-') ||
              name === META_CACHE
          )
          .map((name) => caches.delete(name))
      );
    })());
  }

  // Cache Next.js static assets.
  if (data.type === 'CACHE_ASSETS' && Array.isArray(data.urls)) {
    event.waitUntil((async () => {
      const cache = await caches.open(ASSET_CACHE);

      await Promise.all(
        data.urls
          .filter((value) => typeof value === 'string')
          .map(async (value) => {
            try {
              const url = new URL(value, self.location.origin);

              if (
                url.origin !== self.location.origin ||
                !url.pathname.startsWith('/_next/static/')
              ) {
                return;
              }

              const response = await fetch(url.href, {
                credentials: 'same-origin',
              });

              if (response.ok && response.type === 'basic') {
                await cache.put(url.href, response);
              }
            } catch {
              // A missing optional asset must not block the POS.
            }
          })
      );
    })());
  }

  // Refresh the cached Orders shell while connected.
  if (data.type === 'CACHE_ORDERS_PAGE') {
    event.waitUntil(cacheOrdersPage());
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // Cache only the authenticated Orders page navigation.
  if (
    request.mode === 'navigate' &&
    url.pathname.replace(/\/$/, '') === '/orders'
  ) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);

        if (
          response.ok &&
          response.headers.get('content-type')?.includes('text/html')
        ) {
          const html = await response.clone().text();

          if (html.includes('data-pos-offline-shell="true"')) {
            const cache = await activePrivateCache();

            if (cache) {
              await cache.put('/orders', response.clone());
            }

            return response;
          }
        }

        // Do not serve a private cached page when the server returns
        // a login redirect, authorization response, or another error.
        return response;
      } catch {
        const cache = await activePrivateCache();
        const cached = cache ? await cache.match('/orders') : null;

        if (cached) return cached;

        return new Response(
          '<!doctype html><title>POS offline</title><main style="font:16px system-ui;padding:32px"><h1>POS is offline</h1><p>Open the Orders screen once while connected before using offline mode.</p></main>',
          {
            status: 503,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
            },
          }
        );
      }
    })());

    return;
  }

  // Cache static assets only. Never cache API responses.
  const isStaticAsset =
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    /\.(?:css|js|woff2?|ttf|otf|svg|png|jpg|jpeg|webp|ico)$/.test(
      url.pathname
    );

  if (!isStaticAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(ASSET_CACHE);

    const cached = await cache.match(request);

    if (cached) return cached;

    // Allow fallback to a previous asset cache during deployments.
    const names = await caches.keys();

    for (
      const name of names.filter(
        (item) =>
          item.startsWith('restaurant-pos-assets-') &&
          item !== ASSET_CACHE
      )
    ) {
      const previous = await (await caches.open(name)).match(request);

      if (previous) return previous;
    }

    const response = await fetch(request);

    if (response.ok && response.type === 'basic') {
      await cache.put(request, response.clone());
    }

    return response;
  })());
});
