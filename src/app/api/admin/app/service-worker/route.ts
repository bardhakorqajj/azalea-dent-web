/**
 * The dashboard app's service worker.
 *
 * Deliberately small. It caches nothing the dashboard shows: patient details
 * must never sit in a phone's cache, and a stale appointment list is worse
 * than none. Its one job today is the page shown when the phone is offline,
 * instead of the browser's own error, which in a home-screen app with no
 * address bar would leave the user with no way back.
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

/* Page loads only. Everything else goes to the network untouched. */
self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(
      () => new Response(OFFLINE_PAGE, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
    ),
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
