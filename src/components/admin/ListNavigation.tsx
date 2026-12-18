"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";

/**
 * Moving around within one list — a status tab, a filter, the next page —
 * without reloading the page.
 *
 * Why a hook and not just a `<Link>`: a link here has to show that something
 * is happening. `navigate` reports `pending` while the server renders the new
 * list, so the list dims in place (`[data-list-pending]` in `admin.css`)
 * instead of the whole page turning into a skeleton. `NavigationPending`
 * leaves same-page links alone for this reason; before it did, its skeleton
 * removed the link mid-click and every tab change became a full reload.
 *
 * How: write the new address with `history.pushState`, which Next folds into
 * its own router state, then `router.refresh()`, which re-renders the current
 * route with the new search params. The header, sidebar and anything typed
 * stay put; only the server-rendered list changes. Back and Forward work, because a
 * `popstate` here refreshes the list for the address the browser went to.
 */
export function useListNavigation() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function navigate(href: string) {
    startTransition(() => {
      window.history.pushState(null, "", href);
      router.refresh();
    });
  }

  return { navigate, pending };
}

/* One `popstate` listener however many list links a page has, so going Back
   asks for one refresh rather than one per link. */
const refreshers = new Set<() => void>();

function refreshOnPopState() {
  const first = refreshers.values().next().value;
  first?.();
}

/** Refreshes the list when Back or Forward lands on another of its addresses. */
export function useRefreshOnHistory() {
  const router = useRouter();

  useEffect(() => {
    const refresh = () => router.refresh();
    if (refreshers.size === 0) window.addEventListener("popstate", refreshOnPopState);
    refreshers.add(refresh);
    return () => {
      refreshers.delete(refresh);
      if (refreshers.size === 0) window.removeEventListener("popstate", refreshOnPopState);
    };
  }, [router]);
}

/** A click that should open a new tab or window is left to the browser. */
export function isPlainClick(event: React.MouseEvent): boolean {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

/**
 * A link to another view of the same list. A real `<a href>`, so it can be
 * opened in a new tab, copied, and followed without JavaScript.
 */
export function ListLink({
  href,
  className,
  children,
  "aria-current": ariaCurrent,
  "aria-label": ariaLabel,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  "aria-current"?: "page" | undefined;
  "aria-label"?: string;
}) {
  const { navigate, pending } = useListNavigation();
  useRefreshOnHistory();

  return (
    <a
      href={href}
      className={className}
      aria-current={ariaCurrent}
      aria-label={ariaLabel}
      data-list-pending={pending ? "" : undefined}
      onClick={(event) => {
        if (!isPlainClick(event)) return;
        event.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </a>
  );
}
