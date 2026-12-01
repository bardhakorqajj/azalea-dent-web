"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import type { AdminDictionary } from "@/admin/get-dictionary";
import { buttonClass } from "@/components/admin/Ui";

import {
  pushPublicKeyAction,
  removePushSubscriptionAction,
  savePushSubscriptionAction,
  sendTestPushAction,
} from "./actions";

type State =
  | "checking"
  | "unsupported"
  | "ios-install"
  | "denied"
  | "off"
  | "on"
  | "working"
  | "failed"
  | "unavailable";

const WORKER_URL = "/api/admin/app/service-worker";

/** The VAPID key as the browser's `subscribe()` wants it. */
function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function registration(): Promise<ServiceWorkerRegistration> {
  /* The layout registers it in production; registering again is harmless and
     covers development, where the layout does not. */
  return navigator.serviceWorker.register(WORKER_URL, { scope: "/" });
}

/**
 * Switches push notifications on or off for the device it is pressed on.
 *
 * Each phone subscribes for itself; there is no way to switch one on from
 * another. An iPhone can only receive web notifications from the installed
 * home-screen app, so in Safari it explains that instead of offering a switch
 * that would fail.
 */
export function PushSwitch({
  csrf,
  labels,
}: {
  csrf: string;
  labels: AdminDictionary["settings"];
}) {
  const router = useRouter();
  const [state, setState] = useState<State>("checking");
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<"sent" | "failed" | null>(null);

  useEffect(() => {
    let cancelled = false;
    const settle = (next: State) => {
      if (!cancelled) setState(next);
    };

    (async () => {
      const ua = navigator.userAgent;
      const isIos =
        /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;

      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        return settle(isIos && !standalone ? "ios-install" : "unsupported");
      }
      if (Notification.permission === "denied") return settle("denied");

      try {
        const existing = await (await registration()).pushManager.getSubscription();
        if (!cancelled) setEndpoint(existing?.endpoint ?? null);
        settle(existing ? "on" : "off");
      } catch {
        settle("unsupported");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const enable = async () => {
    setState("working");
    setTestResult(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return setState(permission === "denied" ? "denied" : "off");

      const publicKey = await pushPublicKeyAction(csrf);
      if (!publicKey) return setState("failed");

      const reg = await registration();
      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyBytes(publicKey),
      });

      const saved = await savePushSubscriptionAction(csrf, subscription.toJSON());
      if (saved !== "saved") {
        await subscription.unsubscribe();
        return setState(saved === "unavailable" ? "unavailable" : "failed");
      }
      setEndpoint(subscription.endpoint);
      setState("on");
      router.refresh();
    } catch {
      setState("failed");
    }
  };

  const disable = async () => {
    setState("working");
    setTestResult(null);
    try {
      const subscription = await (await registration()).pushManager.getSubscription();
      if (subscription) {
        await removePushSubscriptionAction(csrf, subscription.endpoint);
        await subscription.unsubscribe();
      }
      setEndpoint(null);
      setState("off");
      router.refresh();
    } catch {
      setState("failed");
    }
  };

  const test = async () => {
    if (!endpoint) return;
    setTestResult(null);
    setTestResult((await sendTestPushAction(csrf, endpoint)) ? "sent" : "failed");
  };

  const message: Record<State, string | null> = {
    checking: null,
    working: labels.pushWorking,
    unsupported: labels.pushUnsupported,
    "ios-install": labels.pushIosInstall,
    denied: labels.pushDenied,
    off: labels.pushOff,
    on: labels.pushOn,
    failed: labels.pushFailed,
    unavailable: labels.pushUnavailable,
  };

  return (
    <div className="space-y-3">
      {message[state] && (
        <p
          className={
            "text-[0.9375rem] " +
            (state === "on"
              ? "text-[#175637] dark:text-[#9fdcbe]"
              : state === "failed" || state === "denied" || state === "unavailable"
                ? "text-[#96371f] dark:text-[#e8a08d]"
                : "text-ink-600 dark:text-bone-300")
          }
          role="status"
        >
          {message[state]}
        </p>
      )}

      <div className="flex flex-wrap gap-2.5">
        {(state === "off" || state === "failed") && (
          <button type="button" onClick={enable} className={buttonClass("primary", "sm")}>
            {labels.pushEnable}
          </button>
        )}
        {state === "on" && (
          <>
            <button type="button" onClick={test} className={buttonClass("secondary", "sm")}>
              {labels.pushTest}
            </button>
            <button type="button" onClick={disable} className={buttonClass("quiet", "sm")}>
              {labels.pushDisable}
            </button>
          </>
        )}
      </div>

      {testResult && (
        <p className="text-[0.875rem] text-ink-600 dark:text-bone-300" role="status">
          {testResult === "sent" ? labels.pushTestSent : labels.pushTestFailed}
        </p>
      )}
    </div>
  );
}
