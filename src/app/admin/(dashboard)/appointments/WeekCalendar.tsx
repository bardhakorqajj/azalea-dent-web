"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import type { AdminDictionary } from "@/admin/get-dictionary";
import { buttonClass } from "@/components/admin/Ui";
import { DEFAULT_DURATION_MINUTES, fromMinutes, toMinutes } from "@/lib/appointment-clashes";
import type { AppointmentStatus } from "@/lib/db/types";
import { cn, interpolate } from "@/lib/utils";

import { moveAppointmentAction } from "./actions";

/**
 * A week of appointments on a time grid: one column a day, Monday first, the
 * hours down the side, each visit a block as long as it lasts. The hours the
 * clinic is closed are shaded, so a booking outside them stands out.
 *
 * - Click a block to open the appointment.
 * - Drag a block to another day or time to move it (with a mouse; on a
 *   touch screen a swipe scrolls instead). The server checks the
 *   new time for clashes first and, if there is one, asks before moving.
 * - Click a free time to start a new appointment there.
 *
 * Visits with no time set (only a part of the day, or nothing) sit in a row
 * above the grid, since they have no place on it.
 */

export type WeekEntry = {
  id: string;
  date: string;
  time: string | null;
  durationMinutes: number | null;
  patientName: string;
  detail: string | null;
  status: AppointmentStatus;
  statusLabel: string;
};

export type WeekDay = {
  date: string;
  /** "Hë 21". */
  label: string;
  /** Opening hours that day, or null when the clinic is closed. */
  hours: { opens: string; closes: string } | null;
};

const HOUR_PX = 64;
const SNAP_MINUTES = 15;
const PX_PER_MINUTE = HOUR_PX / 60;

const statusBlock: Record<AppointmentStatus, string> = {
  pending: "border-warning/50 bg-warning/[0.14] text-fg",
  confirmed: "border-info/45 bg-info/[0.13] text-fg",
  completed: "border-positive/40 bg-positive/[0.12] text-fg-muted",
  cancelled: "border-line bg-fg/[0.04] text-fg-subtle line-through",
  no_show: "border-danger/40 bg-danger/[0.10] text-fg-muted",
};

type Placed = WeekEntry & { start: number; end: number; lane: number; lanes: number };

/** Side by side where visits overlap: each takes the first free lane. */
function placeDay(entries: WeekEntry[]): Placed[] {
  const timed = entries
    .filter((entry) => entry.time)
    .map((entry) => {
      const start = toMinutes(entry.time as string);
      return { ...entry, start, end: start + (entry.durationMinutes || DEFAULT_DURATION_MINUTES), lane: 0, lanes: 1 };
    })
    .sort((a, b) => a.start - b.start || b.end - a.end);

  const placed: Placed[] = [];
  let group: Placed[] = [];
  let groupEnd = -1;
  const close = () => {
    const lanes = Math.max(1, ...group.map((item) => item.lane + 1));
    for (const item of group) item.lanes = lanes;
    placed.push(...group);
    group = [];
  };

  for (const entry of timed) {
    if (entry.start >= groupEnd && group.length > 0) close();
    const laneEnds: number[] = [];
    for (const item of group) laneEnds[item.lane] = Math.max(laneEnds[item.lane] ?? 0, item.end);
    let lane = laneEnds.findIndex((end) => end <= entry.start);
    if (lane === -1) lane = laneEnds.length;
    group.push({ ...entry, lane });
    groupEnd = Math.max(groupEnd, entry.end);
  }
  if (group.length > 0) close();
  return placed;
}

/**
 * A drag ends with a click on the link that was dragged: that click is not a
 * navigation. Caught on the window before anything else sees it, since the
 * block may already be re-rendered elsewhere by the time it arrives.
 */
function swallowNextClick() {
  const swallow = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    stop();
  };
  const stop = () => window.removeEventListener("click", swallow, true);
  window.addEventListener("click", swallow, true);
  setTimeout(stop, 400);
}

type Drag = {
  id: string;
  /** Where in the block it was grabbed, so it does not jump under the pointer. */
  grabOffset: number;
  originX: number;
  originY: number;
  moved: boolean;
  target: { date: string; time: string } | null;
};

export function WeekCalendar({
  days,
  today,
  entries,
  csrfToken,
  errorLabel,
  labels,
}: {
  days: WeekDay[];
  today: string;
  entries: WeekEntry[];
  csrfToken: string;
  /** Shown when a move fails for any reason but a clash. */
  errorLabel: string;
  labels: {
    appointments: AdminDictionary["appointments"];
    common: AdminDictionary["common"];
  };
}) {
  const { appointments: t, common } = labels;
  const router = useRouter();

  /* Moves shown at once, before the server confirms; dropped if it refuses.
     Once the page refreshes, `entries` already holds the new time. */
  const [moves, setMoves] = useState<Record<string, { date: string; time: string }>>({});
  const items = entries.map((entry) => (moves[entry.id] ? { ...entry, ...moves[entry.id] } : entry));

  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const [hover, setHover] = useState<{ date: string; minutes: number } | null>(null);
  const [pending, setPending] = useState<{ id: string; date: string; time: string; messages: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const columnRefs = useRef(new Map<string, HTMLDivElement>());

  /* The hours shown: the opening hours, widened to any visit outside them. */
  const timedStarts = items.filter((item) => item.time).map((item) => toMinutes(item.time as string));
  const timedEnds = items
    .filter((item) => item.time)
    .map((item) => toMinutes(item.time as string) + (item.durationMinutes || DEFAULT_DURATION_MINUTES));
  const opens = days.flatMap((day) => (day.hours ? [toMinutes(day.hours.opens)] : []));
  const closes = days.flatMap((day) => (day.hours ? [toMinutes(day.hours.closes)] : []));
  const firstHour = Math.floor(Math.min(opens.length ? Math.min(...opens) : 8 * 60, ...timedStarts) / 60);
  const lastHour = Math.ceil(Math.max(closes.length ? Math.max(...closes) : 20 * 60, ...timedEnds) / 60);
  const startHour = Math.max(0, Math.min(firstHour, 8));
  const endHour = Math.min(24, Math.max(lastHour, startHour + 8));
  const gridMinutes = (endHour - startHour) * 60;
  const hours = Array.from({ length: endHour - startHour }, (_, index) => startHour + index);

  /* The day and time under a point: rounded to the nearest quarter hour for a
     drop, or the quarter hour it falls in for a click. */
  function pointToSlot(clientX: number, clientY: number, offset = 0, floor = false) {
    for (const day of days) {
      const column = columnRefs.current.get(day.date);
      if (!column) continue;
      const rect = column.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right) continue;
      const raw = (clientY - offset - rect.top) / PX_PER_MINUTE;
      const snapped = (floor ? Math.floor : Math.round)(raw / SNAP_MINUTES) * SNAP_MINUTES;
      const minutes = Math.max(0, Math.min(gridMinutes - SNAP_MINUTES, snapped)) + startHour * 60;
      return { date: day.date, minutes };
    }
    return null;
  }

  async function move(id: string, date: string, time: string, force: boolean) {
    const undo = () =>
      setMoves((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
    setMoves((current) => ({ ...current, [id]: { date, time } }));
    setError(null);
    const data = new FormData();
    data.set("csrf", csrfToken);
    data.set("id", id);
    data.set("date", date);
    data.set("time", time);
    if (force) data.set("force", "1");
    try {
      const result = await moveAppointmentAction(data);
      if (result.status === "moved") {
        router.refresh();
        return;
      }
      undo();
      if (result.status === "clash") {
        setPending({ id, date, time, messages: result.messages });
        dialogRef.current?.showModal();
      } else {
        setError(result.message);
      }
    } catch {
      undo();
      setError(errorLabel);
    }
  }

  function onBlockPointerDown(event: React.PointerEvent, entry: Placed) {
    /* Mouse and pen only: on a touch screen a swipe over a visit scrolls,
       and a tap opens it. */
    if (event.button !== 0 || event.pointerType === "touch") return;
    const block = event.currentTarget as HTMLElement;
    const rect = block.getBoundingClientRect();
    const next: Drag = {
      id: entry.id,
      grabOffset: event.clientY - rect.top,
      originX: event.clientX,
      originY: event.clientY,
      moved: false,
      target: null,
    };
    dragRef.current = next;
    setDrag(next);
    block.setPointerCapture(event.pointerId);
  }

  function onBlockPointerMove(event: React.PointerEvent) {
    const current = dragRef.current;
    if (!current) return;
    const distance = Math.hypot(event.clientX - current.originX, event.clientY - current.originY);
    if (!current.moved && distance < 5) return;
    const slot = pointToSlot(event.clientX, event.clientY, current.grabOffset);
    const next = { ...current, moved: true, target: slot ? { date: slot.date, time: fromMinutes(slot.minutes) } : null };
    dragRef.current = next;
    setDrag(next);
  }

  function onBlockPointerUp() {
    const current = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!current?.moved) return;
    swallowNextClick();
    const entry = items.find((item) => item.id === current.id);
    if (!current.target || !entry) return;
    if (entry.date === current.target.date && entry.time === current.target.time) return;
    void move(current.id, current.target.date, current.target.time, false);
  }

  const dragged = drag?.moved ? items.find((item) => item.id === drag.id) : null;
  const untimed = items.filter((item) => !item.time);

  return (
    <div>
      {error && (
        <p role="alert" className="border-b border-danger/25 bg-danger/[0.07] px-5 py-2 text-[0.8125rem] text-danger">
          {error}
        </p>
      )}

      <div className="overflow-x-auto">
        <div className="min-w-[48rem]">
          {/* Day names, and the visits with no time. */}
          <div className="admin-divide grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b">
            <div className="sticky left-0 z-20 bg-surface" />
            {days.map((day) => (
              <div
                key={day.date}
                className={cn(
                  "border-l border-line px-2 py-2 text-center text-[0.75rem] font-medium capitalize",
                  day.date === today ? "text-accent-fg" : "text-fg-muted",
                )}
              >
                <span className={cn(day.date === today && "rounded-full bg-accent/15 px-2 py-0.5 font-semibold")}>
                  {day.label}
                </span>
              </div>
            ))}
          </div>

          {untimed.length > 0 && (
            <div className="admin-divide grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b">
              <div className="sticky left-0 z-20 bg-surface px-1.5 py-1.5 text-right text-[0.625rem] leading-tight text-fg-subtle">
                {t.untimed}
              </div>
              {days.map((day) => (
                <div key={day.date} className="min-w-0 space-y-1 border-l border-line p-1">
                  {untimed
                    .filter((item) => item.date === day.date)
                    .map((item) => (
                      <Link
                        key={item.id}
                        href={`/appointments/${item.id}`}
                        title={`${item.patientName} — ${item.statusLabel}`}
                        className={cn(
                          "block truncate rounded-md border px-1.5 py-0.5 text-[0.6875rem]",
                          statusBlock[item.status],
                        )}
                      >
                        {item.patientName}
                      </Link>
                    ))}
                </div>
              ))}
            </div>
          )}

          {/* The time grid. */}
          <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]">
            {/* The hours stay in view while a narrow screen scrolls the days. */}
            <div className="sticky left-0 z-20 bg-surface" style={{ height: gridMinutes * PX_PER_MINUTE }}>
              {hours.map((hour, index) => (
                <span
                  key={hour}
                  className="tnum absolute right-2 -translate-y-1/2 text-[0.6875rem] text-fg-subtle"
                  style={{ top: index * HOUR_PX }}
                >
                  {index === 0 ? "" : `${String(hour).padStart(2, "0")}:00`}
                </span>
              ))}
            </div>

            {days.map((day) => {
              const placed = placeDay(items.filter((item) => item.date === day.date));
              const open = day.hours ? toMinutes(day.hours.opens) - startHour * 60 : null;
              const close = day.hours ? toMinutes(day.hours.closes) - startHour * 60 : null;
              const hovered = hover?.date === day.date && !drag ? hover.minutes : null;
              const target = drag?.moved && drag.target?.date === day.date ? drag.target : null;

              return (
                <div
                  key={day.date}
                  ref={(element) => {
                    if (element) columnRefs.current.set(day.date, element);
                  }}
                  className={cn(
                    "relative cursor-pointer border-l border-line",
                    day.date === today && "bg-accent/[0.035]",
                  )}
                  style={{ height: gridMinutes * PX_PER_MINUTE }}
                  onPointerMove={(event) => {
                    if (event.target !== event.currentTarget) return setHover(null);
                    const slot = pointToSlot(event.clientX, event.clientY, 0, true);
                    if (slot) setHover({ date: slot.date, minutes: slot.minutes });
                  }}
                  onPointerLeave={() => setHover(null)}
                  onClick={(event) => {
                    if (event.target !== event.currentTarget || hovered === null) return;
                    router.push(`/appointments/new?date=${day.date}&time=${fromMinutes(hovered)}`);
                  }}
                >
                  {/* Hour lines. */}
                  {hours.map((hour, index) => (
                    <span
                      key={hour}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 border-t border-line/70"
                      style={{ top: index * HOUR_PX }}
                    />
                  ))}

                  {/* Closed: the whole day, or before opening and after closing. */}
                  {open === null || close === null ? (
                    <span aria-hidden="true" className="admin-closed pointer-events-none absolute inset-0" />
                  ) : (
                    <>
                      {open > 0 && (
                        <span
                          aria-hidden="true"
                          className="admin-closed pointer-events-none absolute inset-x-0 top-0"
                          style={{ height: open * PX_PER_MINUTE }}
                        />
                      )}
                      {close < gridMinutes && (
                        <span
                          aria-hidden="true"
                          className="admin-closed pointer-events-none absolute inset-x-0 bottom-0"
                          style={{ top: close * PX_PER_MINUTE }}
                        />
                      )}
                    </>
                  )}

                  {hovered !== null && (
                    <span
                      aria-hidden="true"
                      className="tnum pointer-events-none absolute inset-x-1 rounded-md border border-dashed border-accent/60 bg-accent/[0.08] px-1.5 text-[0.6875rem] leading-[1.25rem] text-accent-fg"
                      style={{ top: (hovered - startHour * 60) * PX_PER_MINUTE, height: 30 * PX_PER_MINUTE }}
                    >
                      + {fromMinutes(hovered)}
                    </span>
                  )}

                  {placed.map((entry) => {
                    const top = (entry.start - startHour * 60) * PX_PER_MINUTE;
                    const height = Math.max((entry.end - entry.start) * PX_PER_MINUTE, 22);
                    const width = 100 / entry.lanes;
                    const isDragged = drag?.moved && drag.id === entry.id;
                    return (
                      <Link
                        key={entry.id}
                        href={`/appointments/${entry.id}`}
                        draggable={false}
                        title={`${entry.time} ${entry.patientName}${entry.detail ? ` — ${entry.detail}` : ""} — ${entry.statusLabel}`}
                        onPointerDown={(event) => onBlockPointerDown(event, entry)}
                        onPointerMove={onBlockPointerMove}
                        onPointerUp={onBlockPointerUp}
                        onPointerCancel={() => {
                          dragRef.current = null;
                          setDrag(null);
                        }}
                        className={cn(
                          "absolute overflow-hidden rounded-md border px-1.5 py-px text-[0.6875rem] leading-[1.2] shadow-sm transition-opacity select-none hover:z-10 hover:shadow-md",
                          statusBlock[entry.status],
                          isDragged ? "cursor-grabbing opacity-40" : "cursor-grab",
                        )}
                        style={{
                          top,
                          height,
                          left: `calc(${entry.lane * width}% + 2px)`,
                          width: `calc(${width}% - 4px)`,
                        }}
                      >
                        {height < 30 ? (
                          /* A short visit: time and name on one line. */
                          <span className="block truncate">
                            <span className="tnum font-semibold">{entry.time}</span> {entry.patientName}
                          </span>
                        ) : (
                          <>
                            <span className="tnum block font-semibold">
                              {entry.time}–{fromMinutes(entry.end)}
                            </span>
                            <span className="block truncate font-medium">{entry.patientName}</span>
                          </>
                        )}
                        {entry.detail && height > 44 && (
                          <span className="block truncate text-fg-muted">{entry.detail}</span>
                        )}
                      </Link>
                    );
                  })}

                  {/* Where a dragged visit would land. */}
                  {target && dragged && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "tnum pointer-events-none absolute inset-x-1 z-20 rounded-md border-2 border-dashed px-1.5 py-0.5 text-[0.6875rem] leading-tight font-semibold",
                        statusBlock[dragged.status],
                      )}
                      style={{
                        top: (toMinutes(target.time) - startHour * 60) * PX_PER_MINUTE,
                        height: Math.max((dragged.durationMinutes || DEFAULT_DURATION_MINUTES) * PX_PER_MINUTE, 22),
                      }}
                    >
                      {target.time} · {dragged.patientName}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="admin-divide border-t px-5 py-2.5 text-[0.75rem] text-fg-subtle">{t.dragHint}</p>

      <dialog
        ref={dialogRef}
        className="admin-dialog"
        aria-label={t.moveTitle}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={() => setPending(null)}
      >
        <div className="px-5 py-4">
          <h2 className="text-[1rem] font-semibold text-fg">{t.moveTitle}</h2>
          {pending && (
            <p className="mt-1 text-[0.8125rem] text-fg-muted">
              {interpolate(t.moveTo, { date: pending.date.split("-").reverse().join("."), time: pending.time })}
            </p>
          )}
          <ul className="mt-3 list-disc space-y-1 pl-4 text-[0.875rem] text-fg">
            {pending?.messages.map((message) => <li key={message}>{message}</li>)}
          </ul>
        </div>
        <div className="admin-divide flex justify-end gap-2 border-t px-5 py-3">
          <button type="button" onClick={() => dialogRef.current?.close()} className={buttonClass("quiet", "sm")}>
            {common.cancel}
          </button>
          <button
            type="button"
            onClick={() => {
              const target = pending;
              dialogRef.current?.close();
              if (target) void move(target.id, target.date, target.time, true);
            }}
            className={buttonClass("primary", "sm")}
          >
            {t.moveConfirm}
          </button>
        </div>
      </dialog>
    </div>
  );
}
