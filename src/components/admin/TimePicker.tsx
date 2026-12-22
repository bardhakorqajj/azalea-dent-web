"use client";

import { useId, useState } from "react";

import { cn } from "@/lib/utils";

import { IconClock, IconClose } from "./Icons";
import { useAnnounceChange } from "./useAnnounceChange";
import { usePopover } from "./usePopover";

/**
 * A time of day in the dashboard's own style, in place of the browser's time
 * input, which looks different on every browser and shows "02:30 PM" on an
 * English one. Always 24-hour, "14:30".
 *
 * The button opens two columns, hours and minutes in steps of five; picking
 * the minute closes it. A time already saved off the five-minute grid stays
 * in the list, so editing never changes it unasked.
 *
 * Posts `HH:MM` under `name`, as the native input did. Uncontrolled with
 * `defaultValue`, or controlled with `value` and `onValueChange`.
 */

export type TimePickerLabels = { clearTime: string; hour: string; minute: string };

const HOURS = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0"));
const MINUTE_STEP = 5;

export function TimePicker({
  id,
  name,
  defaultValue,
  value: controlled,
  onValueChange,
  labels,
  required,
  disabled,
  invalid,
  describedBy,
  ariaLabel,
  compact = false,
  className,
}: {
  id?: string;
  name?: string;
  defaultValue?: string | null;
  value?: string;
  onValueChange?: (value: string) => void;
  labels: TimePickerLabels;
  required?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  ariaLabel?: string;
  /** The shorter control of a dense table. */
  compact?: boolean;
  className?: string;
}) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const valid = (time?: string | null) => (time && /^\d{2}:\d{2}/.test(time) ? time.slice(0, 5) : "");
  const [own, setOwn] = useState(valid(defaultValue));
  const value = controlled !== undefined ? valid(controlled) : own;
  const { open, setOpen, placeUp, rootRef, triggerRef } = usePopover(280);
  const postedRef = useAnnounceChange(value);

  const [hour, minute] = value ? value.split(":") : ["", ""];
  const minutes = Array.from({ length: 60 / MINUTE_STEP }, (_, index) =>
    String(index * MINUTE_STEP).padStart(2, "0"),
  );
  if (minute && !minutes.includes(minute)) {
    minutes.push(minute);
    minutes.sort();
  }

  function set(next: string) {
    if (controlled === undefined) setOwn(next);
    onValueChange?.(next);
  }

  const column = "relative max-h-56 overflow-y-auto overscroll-contain px-1 py-1";
  const cell = (on: boolean) =>
    cn(
      "tnum flex h-8 w-full items-center justify-center rounded-md text-[0.875rem] transition-colors",
      on ? "bg-solid font-semibold text-solid-fg" : "text-fg hover:bg-fg/[0.07]",
    );
  const scrollTo = (on: boolean) => (element: HTMLButtonElement | null) => {
    /* Centre the chosen one in its own column, without moving the page. */
    const list = element?.parentElement;
    if (on && element && list) list.scrollTop = element.offsetTop - list.clientHeight / 2 + element.offsetHeight / 2;
  };

  return (
    <div ref={rootRef} data-popover-open={open || undefined} className={cn("relative min-w-0", className)}>
      {name && (
        <input
          ref={postedRef}
          name={name}
          value={value}
          required={required}
          onChange={() => {}}
          onFocus={() => triggerRef.current?.focus()}
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-4 h-px w-px opacity-0"
        />
      )}
      <button
        ref={triggerRef}
        id={baseId}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={cn(
          "admin-control flex items-center gap-2 text-left",
          compact && "min-h-9 py-1.5",
          value && !required && !disabled && "pr-9",
          invalid && "border-danger",
        )}
      >
        <IconClock className="h-4 w-4 shrink-0 text-fg-subtle" />
        <span className={cn("tnum truncate", !value && "text-fg-subtle")}>{value || "--:--"}</span>
      </button>
      {value && !required && !disabled && (
        <button
          type="button"
          aria-label={labels.clearTime}
          onClick={() => set("")}
          className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-fg/[0.06] hover:text-fg"
        >
          <IconClose className="h-3.5 w-3.5" />
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label={ariaLabel}
          className={cn(
            "absolute left-0 z-40 w-[9.5rem] rounded-xl border border-line bg-surface-raised p-1 shadow-overlay",
            placeUp ? "bottom-full mb-1" : "top-full mt-1",
          )}
        >
          <div className="grid grid-cols-2 border-b border-line pb-1 text-center text-[0.6875rem] font-medium text-fg-subtle">
            <span>{labels.hour}</span>
            <span>{labels.minute}</span>
          </div>
          <div className="grid grid-cols-2 divide-x divide-line">
            <div role="group" aria-label={labels.hour} className={column}>
              {HOURS.map((each) => (
                <button
                  key={each}
                  ref={scrollTo(each === (hour || "08"))}
                  type="button"
                  aria-pressed={each === hour}
                  onClick={() => set(`${each}:${minute || "00"}`)}
                  className={cell(each === hour)}
                >
                  {each}
                </button>
              ))}
            </div>
            <div role="group" aria-label={labels.minute} className={column}>
              {minutes.map((each) => (
                <button
                  key={each}
                  ref={scrollTo(each === minute)}
                  type="button"
                  aria-pressed={each === minute}
                  onClick={() => {
                    set(`${hour || "09"}:${each}`);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={cell(each === minute)}
                >
                  {each}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
