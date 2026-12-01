"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Registers the dashboard app's service worker, and follows it when a
 * notification is tapped while the app is open.
 *
 * The worker cannot move an open window itself on every phone (Safari has no
 * `WindowClient.navigate`), so it posts the address here and the app's own
 * router goes there, the same as tapping a link.
 *
 * Registration is production only: in development a worker outlives code
 * changes and makes hot reloading confusing.
 */
export function AppRegistration() {
  const router = useRouter();

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: unknown; url?: unknown } | null;
      if (data?.type !== "open" || typeof data.url !== "string") return;
      /* Only an address inside the dashboard: never a different site. */
      if (!data.url.startsWith("/") || data.url.startsWith("//")) return;
      router.push(data.url);
    };
    navigator.serviceWorker.addEventListener("message", onMessage);

    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/api/admin/app/service-worker", { scope: "/" })
        .catch(() => {
          /* Not being installable is not an error worth showing anyone. */
        });
    }

    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [router]);

  return null;
}
