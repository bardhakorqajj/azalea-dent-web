"use client";

import { useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { buttonClass } from "./Ui";

/**
 * A "Filters" button that opens the less-used filters in a panel, applied
 * together with one Apply button.
 *
 * The fields are children, rendered inside the list's filter form, so Apply
 * is that form's own submit and they post with the search and the tab. They
 * sit in `[data-filter-panel]`, which tells `FilterForm` not to apply each one
 * as it changes.
 *
 * Cancel — or Escape, or a click outside — closes the panel and puts every
 * field back as it was, by remounting the fields: they are uncontrolled (and
 * the date range keeps its own state), so a fresh mount is a fresh copy of
 * the values the page was rendered with.
 */
export function FilterPanel({
  label,
  applyLabel,
  cancelLabel,
  activeCount,
  children,
}: {
  label: string;
  applyLabel: string;
  cancelLabel: string;
  /** How many of these filters are set now, shown on the button. */
  activeCount: number;
  children: React.ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function cancel() {
    setOpen(false);
    setDraft((value) => value + 1);
  }

  /* Closes like any dropdown: Escape, or a press anywhere else. */
  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      setDraft((value) => value + 1);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      /* A list or calendar open inside closes first, on its own. */
      if (root.current?.querySelector("[data-popover-open]")) return;
      close();
      trigger.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    /* On a phone the dropdown is placed against the whole toolbar (the
       form, which is `relative`) and spans it, wherever the button sits;
       from `sm` it hangs from the button. */
    <div ref={root} className="flex-none sm:relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => (open ? cancel() : setOpen(true))}
        className={cn(
          buttonClass("secondary", "sm", "min-h-9"),
          activeCount > 0 && "border-accent/60 bg-accent/[0.08]",
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="h-4 w-4">
          <path d="M3 5h14M6 10h8M8.5 15h3" />
        </svg>
        {label}
        {activeCount > 0 && (
          <span className="tnum flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-accent px-1 text-[0.6875rem] font-semibold text-solid">
            {activeCount}
          </span>
        )}
      </button>

      {/* Hidden rather than unmounted while closed, so the fields still post
          with a search typed in the toolbar. */}
      <div
        id={`${id}-panel`}
        data-filter-panel=""
        hidden={!open}
        className="absolute inset-x-3 top-full z-30 mt-1 rounded-xl border border-line bg-surface shadow-overlay sm:inset-x-auto sm:left-0 sm:mt-2 sm:w-[21rem]"
      >
        <div key={draft} className="space-y-3.5 p-3.5">
          {children}
        </div>
        <div className="admin-divide flex justify-end gap-2 border-t px-3.5 py-2.5">
          <button type="button" onClick={cancel} className={buttonClass("quiet", "sm")}>
            {cancelLabel}
          </button>
          <button type="submit" onClick={() => setOpen(false)} className={buttonClass("primary", "sm")}>
            {applyLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
