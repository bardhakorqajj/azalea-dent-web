/**
 * The dashboard app's service worker.
 *
 * Deliberately small. It caches nothing the dashboard shows: patient details
 * must never sit in a phone's cache, and a stale appointment list is worse
 * than none. It does two things:
 *
 *   - shows a page when the phone is offline, instead of the browser's own
 *     error, which in a home-screen app with no address bar would leave the
 *     user with no way back; online, it leaves page loads entirely alone;
 *   - shows push notifications for new bookings and messages, and opens the
 *     right page in the dashboard when one is tapped.
 *
 * Served from /api/admin with `Service-Worker-Allowed: /` so it can control
 * the whole dashboard, for the same hostname reasons as the manifest.
 */

export const dynamic = "force-static";

const OFFLINE_PAGE = `<!doctype html>
<html lang="sq"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pa internet — Azalea Dent</title>
<style>
  :root { color-scheme: light dark; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center;
         font: 16px/1.5 system-ui, sans-serif; background: #f5f1ea; color: #14171a; }
  @media (prefers-color-scheme: dark) { body { background: #0c0e0f; color: #f5f1ea; } }
  main { max-width: 22rem; padding: 2rem 1.5rem; text-align: center; }
  h1 { font-size: 1.25rem; margin: 0 0 .5rem; }
  p { margin: 0 0 1.5rem; opacity: .75; }
  button { font: inherit; padding: .7rem 1.4rem; border: 0; border-radius: 4px;
           background: #14171a; color: #f5f1ea; }
  @media (prefers-color-scheme: dark) { button { background: #e3b657; color: #14171a; } }
</style></head>
<body><main>
  <h1>Nuk ka lidhje me internetin</h1>
  <p>Paneli ka nevojë për internet për të treguar takimet dhe pacientët. Kontrolloni lidhjen dhe provoni përsëri.</p>
  <button onclick="location.reload()">Provo përsëri</button>
</main></body></html>`;

const WORKER = `
const OFFLINE_PAGE = ${JSON.stringify(OFFLINE_PAGE)};

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

/* A new booking or message, sent by lib/push-notify.ts. */
self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch (error) {
    message = { body: event.data ? event.data.text() : "" };
  }
  const url = typeof message.url === "string" && message.url.startsWith("/") ? message.url : "/";
  event.waitUntil(
    self.registration.showNotification(message.title || "Azalea Dent", {
      body: message.body || "",
      tag: message.tag,
      icon: "/api/admin/app/icon/192",
      badge: "/api/admin/app/icon/192",
      data: { url },
    }),
  );
});

/*
 * Opens the page the notification is about.
 *
 * If the app is already open, it is brought forward and told where to go by
 * message, and navigates itself (see AppRegistration). WindowClient.navigate
 * would be shorter, but Safari does not implement it and Chrome refuses it
 * for a window this worker does not control, and either way the tap did
 * nothing. With no window open, the app is opened at that page.
 */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin);
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const open = windows.find((client) => new URL(client.url).origin === self.location.origin);
      if (open) {
        open.postMessage({ type: "open", url: url.pathname + url.search });
        try {
          await open.focus();
        } catch (error) {
          /* Focus can be refused; the message has already been sent. */
        }
        return;
      }
      await self.clients.openWindow(url.href);
    })(),
  );
});

/*
 * The offline page, and nothing else.
 *
 * Online, the worker stays out of the way entirely: it does not answer page
 * loads, so the browser makes them itself. Answering them through the worker
 * looked harmless but is not on iPhones, where a page load that ends in a
 * redirect (every form in the dashboard does) fails when the worker passes it
 * back, and the tap appears to do nothing.
 */
self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate" || event.request.method !== "GET") return;
  if (self.navigator.onLine !== false) return;
  event.respondWith(
    new Response(OFFLINE_PAGE, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
  );
});
`;

export function GET() {
  return new Response(WORKER, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Service-Worker-Allowed": "/",
      /* A new version should reach phones on their next visit. */
      "Cache-Control": "no-cache",
    },
  });
}
