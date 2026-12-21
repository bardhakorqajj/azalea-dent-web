"use client";

import { useListNavigation, useRefreshOnHistory } from "./ListNavigation";

/**
 * The search-and-filter form over a list.
 *
 * It is a GET form to `action`, so it works without JavaScript and every
 * filtered view has an address. With JavaScript it applies in place instead —
 * the list re-renders and the page does not reload (see `ListNavigation.tsx`)
 * — and empty fields are left out of the address, so it reads
 * `?status=pending,confirmed`, not `?q=&status=pending&status=confirmed&from=`.
 *
 * A dropdown or date in the toolbar applies as soon as it changes. Fields in
 * a `[data-filter-panel]` wait for that panel's Apply button.
 */
export function FilterForm({
  action,
  className,
  children,
}: {
  action: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { navigate, pending } = useListNavigation();
  useRefreshOnHistory();

  function apply(form: HTMLFormElement) {
    /* A filter with several values ticked posts its name once per value;
       they go into the address as one comma-separated parameter. */
    const values = new Map<string, string[]>();
    for (const [key, value] of new FormData(form)) {
      if (typeof value !== "string" || value.trim() === "") continue;
      values.set(key, [...(values.get(key) ?? []), value.trim()]);
    }
    const params = new URLSearchParams();
    for (const [key, list] of values) params.set(key, list.join(","));
    const query = params.toString();
    navigate(query ? `${action}?${query}` : action);
  }

  return (
    <form
      action={action}
      method="get"
      className={className}
      data-list-pending={pending ? "" : undefined}
      onSubmit={(event) => {
        event.preventDefault();
        apply(event.currentTarget);
      }}
      onChange={(event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement) || target.closest("[data-filter-panel]")) return;
        const applies =
          target instanceof HTMLSelectElement ||
          (target instanceof HTMLInputElement && target.type === "date");
        if (applies) apply(event.currentTarget);
      }}
    >
      {children}
    </form>
  );
}
