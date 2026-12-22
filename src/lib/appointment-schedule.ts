import type { AdminDictionary } from "@/admin/get-dictionary";
import {
  findClashes,
  type Clash,
  type ScheduleSlot,
} from "@/lib/appointment-clashes";
import { activeAppointmentsOn } from "@/lib/db/repos/appointments";
import { serviceDuration } from "@/lib/db/repos/services";
import { readSettings } from "@/lib/db/repos/settings";
import { hoursByDay } from "@/lib/settings/registry";
import { interpolate } from "@/lib/utils";

/**
 * The clash check against the live database: the day's other visits and the
 * opening hours in Settings → Orari. The rules are in `appointment-clashes.ts`.
 */

export type SlotRequest = ScheduleSlot & { serviceId: string | null };

/** The visit's own length, else its service's, else the default. */
export async function effectiveDuration(slot: SlotRequest): Promise<number | null> {
  if (slot.durationMinutes) return slot.durationMinutes;
  return slot.serviceId ? serviceDuration(slot.serviceId) : null;
}

export async function clashesFor(slot: SlotRequest, excludeId: string | null): Promise<Clash[]> {
  const [others, settings, durationMinutes] = await Promise.all([
    activeAppointmentsOn(slot.date, excludeId),
    readSettings(),
    effectiveDuration(slot),
  ]);

  return findClashes(
    { ...slot, durationMinutes },
    others.map((row) => ({
      id: row.id,
      patientName: row.patient_name,
      time: row.scheduled_time,
      durationMinutes: row.duration_minutes ?? row.service_duration_minutes,
      teamMemberId: row.team_member_id,
      teamMemberName: row.team_member_name,
    })),
    hoursByDay(settings.hours),
  );
}

/** One plain sentence per clash, in the admin's language. */
export function describeClashes(clashes: Clash[], dict: AdminDictionary): string[] {
  const t = dict.appointments;
  return clashes.map((clash) => {
    switch (clash.kind) {
      case "overlap":
        return clash.teamMemberName
          ? interpolate(t.clashSameDoctor, {
              doctor: clash.teamMemberName,
              patient: clash.patientName,
              start: clash.start,
              end: clash.end,
            })
          : interpolate(t.clashOverlap, {
              patient: clash.patientName,
              start: clash.start,
              end: clash.end,
            });
      case "closed":
        return t.clashClosed;
      case "outsideHours":
        return interpolate(t.clashOutsideHours, { opens: clash.opens, closes: clash.closes });
    }
  });
}
