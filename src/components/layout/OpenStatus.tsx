"use client";

import { useEffect, useState } from "react";

import { formatHours, openStatus } from "@/lib/hours";
import { cn } from "@/lib/utils";

/**
 * "Hapur tani • 14:00 - 20:00": whether the clinic is open right now, by the
 * clock in Prishtina. Worked out in the browser after the first paint (the
 * server cannot know the visitor's moment), and refreshed every minute.
 */
export function OpenStatus({
  labels,
  className,
}: {
  labels: { openNow: string; closedNow: string; closed: string };
  /** Must include a display class, e.g. `inline-flex` or `hidden xl:inline-flex`. */
  className?: string;
}) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 60_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);

  if (!now) return null;
  const { open, rule } = openStatus(now);
  if (!rule) return null;

  return (
    <span
      className={cn(
        "items-center gap-2 rounded-full border border-ink-900/10 bg-bone-50/60 px-3 py-1.5 text-[0.75rem] whitespace-nowrap text-ink-700 dark:border-bone-100/12 dark:bg-ink-900/60 dark:text-bone-200",
        className,
      )}
    >
      <span aria-hidden="true" className="relative flex h-2 w-2">
        {open && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
        )}
        <span
          className={cn(
            "relative inline-flex h-2 w-2 rounded-full",
            open ? "bg-emerald-500" : "bg-ink-400 dark:bg-bone-400",
          )}
        />
      </span>
      <span className="font-medium">{open ? labels.openNow : labels.closedNow}</span>
      <span aria-hidden="true" className="text-ink-400 dark:text-bone-400">
        •
      </span>
      <span className="tabular-nums">{formatHours(rule, labels.closed)}</span>
    </span>
  );
}
