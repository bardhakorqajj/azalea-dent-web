"use client";

import { useEffect } from "react";

/**
 * Registers the dashboard app's service worker, which is what lets a phone
 * install the dashboard and show a proper page when it is offline.
 *
 * Production only: in development a worker outlives code changes and makes
 * hot reloading confusing.
 */
export function AppRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/api/admin/app/service-worker", { scope: "/" })
      .catch(() => {
        /* Not being installable is not an error worth showing anyone. */
      });
  }, []);

  return null;
}
