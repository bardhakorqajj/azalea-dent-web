"use client";

import { useEffect, useRef, useState } from "react";

import type { AdminDictionary } from "@/admin/get-dictionary";
import { cn } from "@/lib/utils";

import {
  addDays,
  displayDate,
  isIsoDate,
  localTodayIso,
  monthBounds,
  monthGrid,
  monthStartOf,
  parseIso,
} from "./calendar";
import { Field } from "./Fields";
import { IconCalendar, IconChevronLeft, IconChevronRight, IconClose } from "./Icons";
import { TimePicker } from "./TimePicker";
import { useAnnounceChange } from "./useAnnounceChange";

/**
 * A form field for one day, in the dashboard's own calendar rather than the
 * browser's: the same look as the filters' date range, on every browser.
 *
 * The button shows the day as "05.12.2026"; clicking it opens a month
 * calendar floating under it. The month's title opens a month and then a year
 * grid, so a date of birth decades back is three clicks, not hundreds.
 *
 * The value is posted under `name` as `YYYY-MM-DD`, exactly what a native
 * date input posted, so no action changes. With `withTime` a time input sits
 * beside it and the two post together as `YYYY-MM-DDTHH:MM`, what a
 * `datetime-local` input posted.
 */

export type DatePickerLabels = Pick<
  AdminDictionary["common"],
  | "pickDate"
  | "clearTime"
  | "hour"
  | "minute"
  | "clearDate"
  | "previousMonth"
  | "nextMonth"
  | "today"
  | "monthNames"
  | "weekdayNames"
>;

type View = "days" | "months" | "years";

export function DatePickerField({
  name,
  label,
  labels,
  defaultValue,
  required,
  hint,
  error,
  className,
  withTime = false,
  today: todayProp,
}: {
  name: string;
  label: string;
  /** `dict.common` will do: it holds every word the picker needs. */
  labels: DatePickerLabels;
  /** `YYYY-MM-DD`, or with `withTime` `YYYY-MM-DDTHH:MM`. */
  defaultValue?: string | null;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  withTime?: boolean;
  /** The clinic's today, when the page knows it; else the browser's. */
  today?: string;
}) {
  const initialDate = defaultValue?.slice(0, 10) ?? "";
  const initialTime = withTime ? (defaultValue?.slice(11, 16) ?? "") : "";

  const [value, setValue] = useState(isIsoDate(initialDate) ? initialDate : "");
  const [time, setTime] = useState(/^\d{2}:\d{2}$/.test(initialTime) ? initialTime : "");
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("days");
  /* Read when the calendar opens, so server and browser render alike. */
  const [today, setToday] = useState(todayProp ?? "");
  const [month, setMonth] = useState(() => monthBounds(value || todayProp || "2026-01-01")[0]);

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  /* Close on a click anywhere else. */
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

  function toggle() {
    if (!open) {
      const current = todayProp ?? localTodayIso();
      setToday(current);
      setView("days");
      setMonth(monthBounds(value || current)[0]);
    }
    setOpen(!open);
  }

  function choose(day: string) {
    setValue(day);
    /* Show the time that will be saved, rather than a blank. */
    if (withTime && !time) setTime("09:00");
    setOpen(false);
    buttonRef.current?.focus();
  }

  const posted = value ? (withTime ? `${value}T${time || "09:00"}` : value) : "";
  const postedRef = useAnnounceChange(posted);

  const [monthStart, monthEnd] = monthBounds(month);
  const monthDate = parseIso(monthStart);
  const year = monthDate.getUTCFullYear();
  const monthIndex = monthDate.getUTCMonth();
  const decadeStart = year - (year % 12);

  const title =
    view === "days"
      ? `${labels.monthNames[monthIndex]} ${year}`
      : view === "months"
        ? String(year)
        : `${decadeStart} – ${decadeStart + 11}`;

  function step(direction: 1 | -1) {
    if (view === "days") {
      setMonth(direction === 1 ? addDays(monthEnd, 1) : monthBounds(addDays(monthStart, -1))[0]);
    } else {
      setMonth(monthStartOf(year + direction * (view === "months" ? 1 : 12), monthIndex));
    }
  }

  const describedBy = [hint && !error ? `${name}-hint` : null, error ? `${name}-error` : null]
    .filter(Boolean)
    .join(" ");

  const navButton =
    "flex h-7 w-7 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-fg/[0.06] hover:text-fg";
  const cell = "tnum rounded-md text-[0.8125rem] text-fg transition-colors";

  return (
    <Field name={name} label={label} hint={hint} error={error} required={required} className={className}>
      <div
        ref={rootRef}
        className={cn("relative", withTime && "grid grid-cols-[minmax(0,1fr)_8.5rem] gap-2")}
        data-popover-open={open || undefined}
      >
        <div className="relative">
          {/* Not `type="hidden"`, so `required` still stops an empty submit
              before the round trip; focus on it is handed to the button. */}
          <input
            ref={postedRef}
            name={name}
            value={posted}
            required={required}
            onChange={() => {}}
            onFocus={() => buttonRef.current?.focus()}
            tabIndex={-1}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-4 h-px w-px opacity-0"
          />
          <button
            ref={buttonRef}
            id={name}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-describedby={describedBy || undefined}
            onClick={toggle}
            className={cn(
              "admin-control flex items-center gap-2 text-left",
              value && "pr-9",
              error && "border-danger",
            )}
          >
            <IconCalendar className="h-4 w-4 shrink-0 text-fg-subtle" />
            <span className={cn("tnum truncate", !value && "text-fg-subtle")}>
              {value ? displayDate(value) : labels.pickDate}
            </span>
          </button>
          {value && !required && (
            <button
              type="button"
              aria-label={labels.clearDate}
              onClick={() => {
                setValue("");
                setTime("");
              }}
              className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-fg/[0.06] hover:text-fg"
            >
              <IconClose className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {withTime && (
          <TimePicker
            ariaLabel={label}
            value={time}
            onValueChange={setTime}
            labels={labels}
            required
            disabled={!value}
          />
        )}

        {open && (
          <div
            role="dialog"
            aria-label={label}
            className="absolute top-full left-0 z-40 mt-1.5 w-[17.5rem] max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface-raised p-2.5 shadow-overlay"
          >
            <div className="flex items-center justify-between">
              <button type="button" aria-label={labels.previousMonth} onClick={() => step(-1)} className={navButton}>
                <IconChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-live="polite"
                disabled={view === "years"}
                onClick={() => setView(view === "days" ? "months" : "years")}
                className="rounded-md px-2 py-0.5 text-[0.8125rem] font-semibold text-fg capitalize transition-colors enabled:hover:bg-fg/[0.06]"
              >
                {title}
              </button>
              <button type="button" aria-label={labels.nextMonth} onClick={() => step(1)} className={navButton}>
                <IconChevronRight className="h-4 w-4" />
              </button>
            </div>

            {view === "days" && (
              <div className="mt-1.5 grid grid-cols-7 text-center">
                {labels.weekdayNames.map((weekday) => (
                  <span
                    key={weekday}
                    aria-hidden="true"
                    className="pb-1 text-[0.6875rem] font-medium text-fg-subtle capitalize"
                  >
                    {weekday}
                  </span>
                ))}
                {monthGrid(monthStart).map((day) => {
                  if (day < monthStart || day > monthEnd) return <span key={day} aria-hidden="true" />;
                  const selected = day === value;
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-label={displayDate(day)}
                      aria-pressed={selected}
                      onClick={() => choose(day)}
                      className={cn(
                        cell,
                        "my-px h-8",
                        selected ? "bg-solid font-semibold text-solid-fg" : "hover:bg-fg/[0.07]",
                        day === today &&
                          !selected &&
                          "font-semibold text-accent-fg underline underline-offset-4",
                      )}
                    >
                      {Number(day.slice(8))}
                    </button>
                  );
                })}
              </div>
            )}

            {view === "months" && (
              <div className="mt-2 grid grid-cols-3 gap-1">
                {labels.monthNames.map((monthName, index) => {
                  const current = value && parseIso(value).getUTCFullYear() === year && parseIso(value).getUTCMonth() === index;
                  return (
                    <button
                      key={monthName}
                      type="button"
                      onClick={() => {
                        setMonth(monthStartOf(year, index));
                        setView("days");
                      }}
                      className={cn(
                        cell,
                        "h-10 capitalize",
                        current ? "bg-solid font-semibold text-solid-fg" : "hover:bg-fg/[0.07]",
                      )}
                    >
                      {monthName.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            )}

            {view === "years" && (
              <div className="mt-2 grid grid-cols-3 gap-1">
                {Array.from({ length: 12 }, (_, index) => decadeStart + index).map((each) => (
                  <button
                    key={each}
                    type="button"
                    onClick={() => {
                      setMonth(monthStartOf(each, monthIndex));
                      setView("months");
                    }}
                    className={cn(
                      cell,
                      "h-10",
                      value && value.startsWith(`${each}-`)
                        ? "bg-solid font-semibold text-solid-fg"
                        : "hover:bg-fg/[0.07]",
                    )}
                  >
                    {each}
                  </button>
                ))}
              </div>
            )}

            {today && (
              <div className="mt-2 flex justify-center border-t border-line pt-2">
                <button
                  type="button"
                  onClick={() => choose(today)}
                  className="rounded-full border border-line px-3 py-0.5 text-[0.75rem] font-medium text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  {labels.today}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Field>
  );
}
