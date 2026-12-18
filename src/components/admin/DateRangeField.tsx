"use client";

import { useId, useState } from "react";

import { cn } from "@/lib/utils";

import { IconCalendar, IconChevronLeft, IconChevronRight, IconClose } from "./Icons";

/**
 * One field for a range of days: "01.12.2026 – 15.12.2026".
 *
 * Clicking it opens a month calendar under it. The first day picked is the
 * start, the second the end (picked the other way round, they are swapped),
 * and the days between are shaded as the pointer moves. Today, this week and
 * this month are one click each.
 *
 * The range is posted as two hidden fields, `from` and `to`, in the ISO form
 * the list's query already reads, so nothing on the server changes. Dates are
 * handled as plain `YYYY-MM-DD` strings in UTC arithmetic: a range of days has
 * no time zone, and doing it in local time is how a calendar ends up a day out
 * around a clock change.
 */

export type DateRangeLabels = {
  placeholder: string;
  pickEnd: string;
  today: string;
  thisWeek: string;
  thisMonth: string;
  previous: string;
  next: string;
  clear: string;
};

function parse(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function iso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(value: string, days: number): string {
  const date = parse(value);
  date.setUTCDate(date.getUTCDate() + days);
  return iso(date);
}

/** "2026-12-05" → "05.12.2026", the way dates are written across the dashboard. */
function display(value: string): string {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

function weekStart(value: string): string {
  const weekday = (parse(value).getUTCDay() + 6) % 7; // Monday = 0
  return addDays(value, -weekday);
}

function monthBounds(value: string): [string, string] {
  const date = parse(value);
  const first = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
  return [iso(first), iso(last)];
}

export function DateRangeField({
  label,
  fromName = "from",
  toName = "to",
  defaultFrom,
  defaultTo,
  today,
  monthNames,
  weekdayNames,
  labels,
}: {
  label: string;
  fromName?: string;
  toName?: string;
  defaultFrom?: string;
  defaultTo?: string;
  /** The clinic's today, from the server, so the page and the calendar agree. */
  today: string;
  /** January first, already in the admin's language. Named on the server,
      because not every browser carries Albanian month names. */
  monthNames: string[];
  /** Monday first, short. */
  weekdayNames: string[];
  labels: DateRangeLabels;
}) {
  const id = useId();
  const valid = (value?: string) => (value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "");

  const [from, setFrom] = useState(valid(defaultFrom));
  const [to, setTo] = useState(valid(defaultTo) || valid(defaultFrom));
  /* Between the first and the second click: only a start is chosen. */
  const [picking, setPicking] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => monthBounds(valid(defaultFrom) || today)[0]);

  const [monthStart, monthEnd] = monthBounds(month);
  const gridStart = weekStart(monthStart);
  const days: string[] = [];
  for (let day = gridStart; day <= monthEnd || days.length % 7 !== 0; day = addDays(day, 1)) {
    days.push(day);
  }

  const monthDate = parse(monthStart);
  const monthTitle = `${monthNames[monthDate.getUTCMonth()]} ${monthDate.getUTCFullYear()}`;

  /* The shaded span: the chosen range, or start-to-pointer while picking. */
  const spanEnd = picking ? (hover ?? from) : to;
  const [low, high] = from && spanEnd && spanEnd < from ? [spanEnd, from] : [from, spanEnd];

  function choose(day: string) {
    if (!picking || !from) {
      setFrom(day);
      setTo("");
      setPicking(true);
      return;
    }
    const [start, end] = day < from ? [day, from] : [from, day];
    setFrom(start);
    setTo(end);
    setPicking(false);
    setOpen(false);
  }

  function preset(start: string, end: string) {
    setFrom(start);
    setTo(end);
    setPicking(false);
    setMonth(monthBounds(start)[0]);
    setOpen(false);
  }

  const shown = from ? (to && to !== from ? `${display(from)} – ${display(to)}` : display(from)) : "";
  const thisWeek = weekStart(today);
  const [thisMonthStart, thisMonthEnd] = monthBounds(today);

  return (
    <div className="min-w-0">
      <label htmlFor={`${id}-input`} className="admin-label mb-1">
        {label}
      </label>

      <input type="hidden" name={fromName} value={from} />
      <input type="hidden" name={toName} value={picking ? from : to} />

      <div className="relative">
        <button
          id={`${id}-input`}
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-calendar`}
          onClick={() => setOpen((value) => !value)}
          className={cn(
            "admin-control flex items-center gap-2 pr-9 text-left",
            !shown && "text-fg-subtle",
          )}
        >
          <IconCalendar className="h-4 w-4 shrink-0 text-fg-subtle" />
          <span className="tnum truncate">{shown || labels.placeholder}</span>
        </button>
        {from && (
          <button
            type="button"
            aria-label={labels.clear}
            onClick={() => {
              setFrom("");
              setTo("");
              setPicking(false);
            }}
            className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-fg/[0.06] hover:text-fg"
          >
            <IconClose className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div id={`${id}-calendar`} className="mt-2 rounded-xl border border-line bg-surface-raised p-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                [labels.today, today, today],
                [labels.thisWeek, thisWeek, addDays(thisWeek, 6)],
                [labels.thisMonth, thisMonthStart, thisMonthEnd],
              ] as const
            ).map(([name, start, end]) => (
              <button
                key={name}
                type="button"
                onClick={() => preset(start, end)}
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[0.75rem] font-medium transition-colors",
                  from === start && to === end
                    ? "border-accent bg-accent/15 text-accent-fg"
                    : "border-line text-fg-muted hover:border-line-strong hover:text-fg",
                )}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="mt-2.5 flex items-center justify-between">
            <button
              type="button"
              aria-label={labels.previous}
              onClick={() => setMonth(monthBounds(addDays(monthStart, -1))[0])}
              className="flex h-7 w-7 items-center justify-center rounded-md text-fg-muted hover:bg-fg/[0.06] hover:text-fg"
            >
              <IconChevronLeft className="h-4 w-4" />
            </button>
            <p aria-live="polite" className="text-[0.8125rem] font-semibold text-fg capitalize">
              {monthTitle}
            </p>
            <button
              type="button"
              aria-label={labels.next}
              onClick={() => setMonth(addDays(monthEnd, 1))}
              className="flex h-7 w-7 items-center justify-center rounded-md text-fg-muted hover:bg-fg/[0.06] hover:text-fg"
            >
              <IconChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-1.5 grid grid-cols-7 text-center" onMouseLeave={() => setHover(null)}>
            {weekdayNames.map((name) => (
              <span
                key={name}
                aria-hidden="true"
                className="pb-1 text-[0.6875rem] font-medium text-fg-subtle capitalize"
              >
                {name.slice(0, 2)}
              </span>
            ))}
            {days.map((day) => {
              /* Days of the neighbouring months are left blank: a range is
                 easier to read when each day appears once. */
              if (day < monthStart || day > monthEnd) return <span key={day} aria-hidden="true" />;
              const inRange = Boolean(low && high && day >= low && day <= high);
              const edge = day === low || day === high;
              return (
                <button
                  key={day}
                  type="button"
                  aria-label={display(day)}
                  aria-pressed={edge}
                  onClick={() => choose(day)}
                  onMouseEnter={() => setHover(day)}
                  className={cn(
                    "tnum my-px h-8 text-[0.8125rem] transition-colors",
                    "text-fg",
                    inRange && !edge && "bg-accent/15",
                    edge
                      ? "rounded-md bg-solid font-semibold text-solid-fg"
                      : "rounded-md hover:bg-fg/[0.07]",
                    day === today && !edge && "font-semibold text-accent-fg underline underline-offset-4",
                  )}
                >
                  {Number(day.slice(8))}
                </button>
              );
            })}
          </div>

          {picking && (
            <p className="mt-1.5 text-center text-[0.75rem] text-fg-muted">{labels.pickEnd}</p>
          )}
        </div>
      )}
    </div>
  );
}
