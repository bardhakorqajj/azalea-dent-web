"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";

import { isPlainClick, useRefreshOnHistory } from "./ListNavigation";

/**
 * The tabs above a list (status, usually).
 *
 * The chosen tab lights up on the click itself, while the list below dims
 * and then changes in place — no page reload (see `ListNavigation.tsx` for
 * why a plain link reloaded). Each tab is still a real link with its own
 * address.
 */
export function FilterTabs({
  label,
  value,
  options,
}: {
  label: string;
  value: string;
  options: { value: string; label: string; href: string; count?: number }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(value);
  useRefreshOnHistory();

  return (
    <nav
      aria-label={label}
      data-list-pending={pending ? "" : undefined}
      className="admin-divide flex gap-1 overflow-x-auto border-b px-3 pt-2 [scrollbar-width:none] sm:px-4"
    >
      {options.map((option) => {
        const current = option.value === shown;
        return (
          <a
            key={option.value}
            href={option.href}
            aria-current={current ? "page" : undefined}
            onClick={(event) => {
              if (!isPlainClick(event)) return;
              event.preventDefault();
              if (current) return;
              startTransition(() => {
                setShown(option.value);
                window.history.pushState(null, "", option.href);
                router.refresh();
              });
            }}
            className={cn(
              "relative -mb-px inline-flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 pt-1.5 pb-2 text-[0.8125rem] font-medium whitespace-nowrap transition-colors",
              current
                ? "border-accent text-fg"
                : "border-transparent text-fg-muted hover:text-fg",
            )}
          >
            {option.label}
            {option.count !== undefined && option.count > 0 && (
              <span
                className={cn(
                  "tnum rounded-full px-1.5 py-px text-[0.6875rem] font-semibold",
                  current ? "bg-accent/20 text-accent-fg" : "bg-fg/[0.07] text-fg-muted",
                )}
              >
                {option.count}
              </span>
            )}
          </a>
        );
      })}
    </nav>
  );
}
