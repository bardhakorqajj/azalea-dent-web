"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

/**
 * Makes a tap on a dashboard link visible at once.
 *
 * Next shows the dashboard's loading skeleton only once the server has
 * answered for the new page, and on a phone that can take a second or more,
 * during which nothing on screen changes and the tap looks as if it missed.
 * People tap again. This shows the skeleton the moment a link is tapped,
 * keeping the sidebar and the top bar where they are, and puts the page back
 * as soon as the address changes to the one that was tapped.
 *
 * Only plain, same-site navigations to another page count: a link opening a
 * new tab, a download, a modified click, or a link to the page already open
 * (with any query: those re-render in place, see `ListNavigation.tsx`) is
 * left alone, and a ten-second ceiling means a navigation that never
 * completes cannot leave the skeleton up for good.
 */
export function NavigationPending({
  children,
  fallback,
}: {
  children: React.ReactNode;
  /** What the content area shows meanwhile: the dashboard's own skeleton. */
  fallback: React.ReactNode;
}) {
  const [pendingFor, setPendingFor] = useState<string | null>(null);
  const [location, setLocation] = useState<string | null>(null);

  /* The address has changed: whatever was pending has arrived. */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPendingFor(null);
  }, [location]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor || !anchor.href) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;

      /* The same page with another query — a tab, a filter, the next page of
         a list — re-renders in place, with the list dimmed while it loads.
         A skeleton over the whole page would hide what is changing, and
         would remove the link before its own handler ran, so the click
         became a full reload. A jump within the page loads nothing at all. */
      if (url.pathname === window.location.pathname) return;

      setPendingFor(url.pathname + url.search);
    };

    /* Capture, so it runs before the Link's own handler takes the click. */
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!pendingFor) return;
    const ceiling = window.setTimeout(() => setPendingFor(null), 10_000);
    return () => window.clearTimeout(ceiling);
  }, [pendingFor]);

  return (
    <>
      <Suspense fallback={null}>
        <LocationWatcher onChange={setLocation} />
      </Suspense>
      {pendingFor ? (
        <div aria-busy="true" aria-live="polite">
          {fallback}
        </div>
      ) : (
        children
      )}
    </>
  );
}

/**
 * Reports the current address. Separate, inside its own Suspense, because
 * reading the query string would otherwise opt the whole layout out of
 * streaming.
 */
function LocationWatcher({ onChange }: { onChange: (location: string) => void }) {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  useEffect(() => {
    onChange(search ? `${pathname}?${search}` : pathname);
  }, [pathname, search, onChange]);

  return null;
}
