/* Service worker: makes the app installable and usable offline.

   Caching strategy:
   1. App shell (built JS, CSS, HTML, icons)   -> precached = cache-first
   2. Pages (navigations)                      -> network-first, then the saved
                                                  app shell, then offline.html
   3. Public API data (universities, filters)  -> network-first, saved copy when offline
   4. Google Fonts                             -> CSS stale-while-revalidate, files cache-first

   Private API data (applications, submissions, favorites, profile) is NEVER
   cached here, so it cannot be seen by the next person on a shared device.
*/
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";
import { CacheableResponsePlugin } from "workbox-cacheable-response";

const DAY = 24 * 60 * 60;

// Activate a new version right away (registerType: "autoUpdate")
self.skipWaiting();
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// ---------- 1. App shell ----------
// The list of built files is injected here by vite-plugin-pwa at build time
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// ---------- 2. Pages ----------
// Online: get the latest page. Offline (or slower than 3 s): use the saved
// app shell, so React can still show cached universities. If even that is
// missing, show the dedicated offline page.
const pages = new NetworkFirst({ cacheName: "pages", networkTimeoutSeconds: 3 });

registerRoute(
  new NavigationRoute(async (options) => {
    try {
      return await pages.handle(options);
    } catch {
      return (
        (await matchPrecache("index.html")) ??
        (await matchPrecache("offline.html")) ??
        Response.error()
      );
    }
  })
);

// ---------- 3. Public API data ----------
// e.g. /api/universities/?page=2, /api/universities/22/, /api/filter-options/
const PUBLIC_API = /\/api\/(universities|filter-options)\//;

registerRoute(
  ({ url, request }) => request.method === "GET" && PUBLIC_API.test(url.pathname),
  new NetworkFirst({
    cacheName: "api-public",
    networkTimeoutSeconds: 4,
    plugins: [
      new CacheableResponsePlugin({ statuses: [200] }), // never save errors
      new ExpirationPlugin({ maxEntries: 300, maxAgeSeconds: 7 * DAY }),
    ],
  })
);

// ---------- 4. Fonts ----------
registerRoute(
  ({ url }) => url.origin === "https://fonts.googleapis.com",
  new StaleWhileRevalidate({ cacheName: "google-fonts-css" })
);

registerRoute(
  ({ url }) => url.origin === "https://fonts.gstatic.com",
  new CacheFirst({
    cacheName: "google-fonts-files",
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 365 * DAY }),
    ],
  })
);
