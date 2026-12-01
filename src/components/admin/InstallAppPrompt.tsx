"use client";

import { useEffect, useState } from "react";

import type { AdminDictionary } from "@/admin/get-dictionary";

import { IconClose } from "./Icons";
import { buttonClass } from "./Ui";

/** Chrome's install event, which TypeScript's DOM types do not include. */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISSED_KEY = "azalea_install_dismissed";

/**
 * Offers to install the dashboard on the phone it is open on.
 *
 * Android and desktop Chrome hand the page an install event, so the button
 * installs directly. Safari on iPhone has no such event and installs only
 * through the Share menu, so there the card says where to tap instead.
 * Anywhere else, or once installed, or once dismissed, it shows nothing.
 */
export function InstallAppPrompt({ labels }: { labels: AdminDictionary["install"] }) {
  const [mode, setMode] = useState<"hidden" | "button" | "ios">("hidden");
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISSED_KEY) === "1";
    } catch {
      /* Private browsing: treat as not dismissed. */
    }
    if (standalone || dismissed) return;

    const ua = navigator.userAgent;
    const isIos =
      /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
    /* Effect-driven by necessity: the platform is only known in the browser. */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isIos) setMode("ios");

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
      setMode("button");
    };
    const onInstalled = () => setMode("hidden");

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (mode === "hidden") return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      /* Nothing to remember it in; it simply comes back next time. */
    }
    setMode("hidden");
  };

  const install = async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === "accepted") setMode("hidden");
    setPromptEvent(null);
  };

  return (
    <div className="admin-card mt-5 flex items-start gap-4 px-5 py-4">
      {/* The app icon itself, so it is recognisable on the home screen later. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/api/admin/app/icon/192"
        alt=""
        width={44}
        height={44}
        className="h-11 w-11 shrink-0 rounded-[10px]"
      />
      <div className="min-w-0 flex-1">
        <p className="text-[0.9375rem] font-medium text-ink-900 dark:text-bone-50">{labels.title}</p>
        <p className="mt-0.5 text-[0.875rem] leading-relaxed text-ink-600 dark:text-bone-300">
          {mode === "ios" ? labels.iosSteps : labels.body}
        </p>
        {mode === "button" && (
          <button type="button" onClick={install} className={buttonClass("primary", "sm", "mt-3")}>
            {labels.install}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label={labels.dismiss}
        className="-mt-1 -mr-2 rounded-sm p-1.5 text-ink-400 hover:text-ink-900 dark:text-ink-300 dark:hover:text-bone-50"
      >
        <IconClose className="h-4 w-4" />
      </button>
    </div>
  );
}
