/**
 * The dashboard as an installable app: what a phone needs to put it on the
 * home screen with its own name and icon, opening full screen.
 *
 * Served under /api/admin rather than as a `manifest.webmanifest` file. Paths
 * with a dot skip `proxy.ts`, so on the dashboard's host a file of that name
 * would be the public website's manifest, and a file in `public/` would be
 * served on the public site too. /api/admin answers only on the dashboard's
 * host and is a 404 everywhere else.
 *
 * No session check: the phone fetches this without cookies, and nothing in
 * it is private — it names the clinic and points at the sign-in page.
 */

export const dynamic = "force-static";

export function GET() {
  const manifest = {
    id: "/",
    name: "Azalea Dent — Paneli",
    short_name: "Azalea Paneli",
    description: "Paneli i klinikës Azalea Dent: takimet, pacientët dhe mesazhet.",
    lang: "sq-AL",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#14171a",
    theme_color: "#14171a",
    categories: ["medical", "business", "productivity"],
    icons: [
      { src: "/api/admin/app/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/api/admin/app/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/api/admin/app/icon/maskable-512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    /* Long-press shortcuts on the home-screen icon (Android). */
    shortcuts: [
      { name: "Takimet", short_name: "Takimet", url: "/appointments" },
      { name: "Mesazhet", short_name: "Mesazhet", url: "/messages" },
      { name: "Takim i ri", short_name: "Takim i ri", url: "/appointments/new" },
    ],
  };

  return new Response(JSON.stringify(manifest), {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
