"use client";

import { useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { IconCheck, IconChevronRight } from "./Icons";

/**
 * A dropdown that holds several values: it looks like a select, shows what
 * is chosen ("Në pritje, Konfirmuar", or "3 të zgjedhura" once it no longer
 * fits), and opens a list of options to tick, any number at once. Nothing
 * ticked means no filter, shown as "Të gjitha".
 *
 * Each option is a real checkbox carrying `name`, so the form posts every
 * ticked value. The list stays in the page while closed, hidden, so the
 * ticks are posted whether it is open or not.
 */
export function MultiSelectField({
  name,
  label,
  options,
  defaultValues,
  allLabel,
  selectedLabel,
}: {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  defaultValues: string[];
  /** Shown when nothing is ticked. */
  allLabel: string;
  /** "{count} selected", when the labels would not fit. */
  selectedLabel: string;
}) {
  const id = useId();
  const [values, setValues] = useState(() => defaultValues.filter((value) => value !== ""));
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    /* Escape closes only this, not a Filtrat dropdown around it, which
       leaves it alone while something inside is open. */
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const chosen = options.filter((option) => values.includes(option.value));
  const summary =
    chosen.length === 0
      ? allLabel
      : chosen.length <= 2
        ? chosen.map((option) => option.label).join(", ")
        : selectedLabel.replace("{count}", String(chosen.length));

  function toggle(value: string, checked: boolean) {
    setValues((current) =>
      checked ? [...current, value] : current.filter((item) => item !== value),
    );
  }

  return (
    <div
      ref={rootRef}
      data-popover-open={open || undefined}
      className="relative min-w-0"
    >
      <label htmlFor={`${id}-button`} className="admin-label mb-1">
        {label}
      </label>
      <button
        ref={buttonRef}
        id={`${id}-button`}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        onClick={() => setOpen((value) => !value)}
        className="admin-control flex items-center gap-2 pr-9 text-left"
      >
        <span className={cn("truncate", chosen.length === 0 && "text-fg-muted")}>{summary}</span>
        {chosen.length > 0 && (
          <span className="tnum ml-auto shrink-0 rounded-full bg-accent/15 px-1.5 text-[0.6875rem] leading-[1.125rem] font-semibold text-accent-fg">
            {chosen.length}
          </span>
        )}
      </button>
      <IconChevronRight
        className={cn(
          "pointer-events-none absolute right-3 bottom-3 h-4 w-4 text-fg-subtle transition-transform",
          open ? "-rotate-90" : "rotate-90",
        )}
      />

      <div
        id={`${id}-list`}
        role="group"
        aria-label={label}
        hidden={!open}
        className="absolute inset-x-0 top-full z-40 mt-1 max-h-60 overflow-y-auto rounded-xl border border-line bg-surface-raised p-1 shadow-overlay"
      >
        {options.map((option) => {
          const checked = values.includes(option.value);
          return (
            <label
              key={option.value}
              className={cn(
                "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[0.875rem] transition-colors select-none hover:bg-fg/[0.05]",
                checked ? "font-medium text-fg" : "text-fg-muted",
              )}
            >
              <input
                type="checkbox"
                name={name}
                value={option.value}
                checked={checked}
                onChange={(event) => toggle(option.value, event.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded-[0.3rem] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50",
                  checked ? "border-transparent bg-solid text-solid-fg" : "border-line-strong bg-surface",
                )}
              >
                {checked && <IconCheck className="h-3 w-3" />}
              </span>
              <span className="truncate">{option.label}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
