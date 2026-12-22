/**
 * When an appointment does not fit: the rules, with no database and no
 * wording, so they can be tested on their own.
 *
 * Two kinds of problem are found:
 *
 *  - another appointment on the same day whose time overlaps. Overlapping is
 *    a clash when both have the same doctor, or when either has no doctor:
 *    with no doctor set nobody can tell they are not the same chair. Two
 *    different doctors at the same time is normal and not reported.
 *  - the clinic's opening hours: the day is closed, or the visit starts
 *    before opening or runs past closing. Skipped when no hours are set at
 *    all, since then there is nothing to compare against.
 *
 * Cancelled and no-show visits never clash; the caller leaves them out.
 * A visit with no time (only "morning" or no preference) has nothing to
 * overlap, and only the closed-day rule applies to it.
 */

import type { WeekdayKey } from "@/lib/settings/registry";

/** How long a visit is taken to last when neither it nor its service says. */
export const DEFAULT_DURATION_MINUTES = 30;

export type ScheduleSlot = {
  /** `YYYY-MM-DD`. */
  date: string;
  /** `HH:MM`, or null when no time is set. */
  time: string | null;
  durationMinutes: number | null;
  teamMemberId: string | null;
};

export type ExistingAppointment = {
  id: string;
  patientName: string;
  time: string | null;
  durationMinutes: number | null;
  teamMemberId: string | null;
  teamMemberName: string | null;
};

export type DayHours = Record<WeekdayKey, { opens: string; closes: string }>;

export type Clash =
  | {
      kind: "overlap";
      id: string;
      patientName: string;
      start: string;
      end: string;
      /** Set when the clash is the same doctor booked twice. */
      teamMemberName: string | null;
    }
  | { kind: "closed" }
  | { kind: "outsideHours"; opens: string; closes: string };

const WEEKDAY_ORDER: WeekdayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
}

export function fromMinutes(total: number): string {
  const clamped = Math.max(0, Math.min(total, 24 * 60));
  return `${String(Math.floor(clamped / 60)).padStart(2, "0")}:${String(clamped % 60).padStart(2, "0")}`;
}

export function weekdayOf(date: string): WeekdayKey {
  return WEEKDAY_ORDER[new Date(`${date}T00:00:00Z`).getUTCDay()] ?? "mon";
}

function duration(minutes: number | null): number {
  return minutes && minutes > 0 ? minutes : DEFAULT_DURATION_MINUTES;
}

export function findClashes(
  slot: ScheduleSlot,
  others: ExistingAppointment[],
  hours: DayHours | null,
): Clash[] {
  const clashes: Clash[] = [];

  if (slot.time) {
    const start = toMinutes(slot.time);
    const end = start + duration(slot.durationMinutes);

    for (const other of others) {
      if (!other.time) continue;
      const otherStart = toMinutes(other.time);
      const otherEnd = otherStart + duration(other.durationMinutes);
      if (!(start < otherEnd && otherStart < end)) continue;

      const sameDoctor =
        slot.teamMemberId !== null && slot.teamMemberId === other.teamMemberId;
      const unknownDoctor = slot.teamMemberId === null || other.teamMemberId === null;
      if (!sameDoctor && !unknownDoctor) continue;

      clashes.push({
        kind: "overlap",
        id: other.id,
        patientName: other.patientName,
        start: fromMinutes(otherStart),
        end: fromMinutes(otherEnd),
        teamMemberName: sameDoctor ? other.teamMemberName : null,
      });
    }
  }

  const configured = hours && Object.values(hours).some((day) => day.opens && day.closes);
  if (hours && configured) {
    const day = hours[weekdayOf(slot.date)];
    if (!day.opens || !day.closes) {
      clashes.push({ kind: "closed" });
    } else if (slot.time) {
      const start = toMinutes(slot.time);
      const end = start + duration(slot.durationMinutes);
      if (start < toMinutes(day.opens) || end > toMinutes(day.closes)) {
        clashes.push({ kind: "outsideHours", opens: day.opens, closes: day.closes });
      }
    }
  }

  return clashes;
}

/** Whether a change touches when or with whom, the only edits worth re-checking. */
export function scheduleChanged(before: ScheduleSlot, after: ScheduleSlot): boolean {
  return (
    before.date !== after.date ||
    (before.time ?? "") !== (after.time ?? "") ||
    (before.durationMinutes ?? 0) !== (after.durationMinutes ?? 0) ||
    (before.teamMemberId ?? "") !== (after.teamMemberId ?? "")
  );
}
