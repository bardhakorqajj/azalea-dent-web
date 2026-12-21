import { clinic } from "@/content/clinic";
import { adminHostConfigured, adminUrl } from "@/lib/admin/host";
import { query, queryOne } from "@/lib/db/client";
import type { AppointmentStatus, TimeSlotValue } from "@/lib/db/types";
import { resolveEmailChannel } from "@/lib/delivery";
import { CLINIC_TIME_ZONE } from "@/lib/hours";
import { notifyDevices } from "@/lib/push-notify";

/**
 * Reminders to the clinic, 12 hours before each appointment: a notification
 * on every phone with the app, and an email to the clinic's address
 * (azaleadent@hotmail.com unless `APPOINTMENT_TO_EMAIL` says otherwise).
 *
 * Run by `/api/cron/reminders` every few minutes. Each run sends what has come
 * due since the last one, so a run that is late or skipped only delays a
 * reminder, never loses it, and each appointment is reminded once per start
 * time (see migration 0005).
 */

/** How far ahead of the appointment the reminder goes out. */
export const REMINDER_LEAD_MS = 12 * 60 * 60 * 1000;

/** The statuses still expecting the patient: the rest need no reminder. */
const REMINDED_STATUSES: AppointmentStatus[] = ["pending", "confirmed"];

/**
 * When a request with only a part of the day is taken to start. Afternoon is
 * the clinic's opening time; a request with no time at all counts as that too.
 */
const SLOT_START: Record<TimeSlotValue, string> = {
  morning: "09:00",
  afternoon: clinic.hours.find((rule) => rule.opens)?.opens ?? "14:00",
  evening: "17:00",
};

export type ReminderCandidate = {
  id: string;
  patient_name: string;
  phone: string | null;
  scheduled_date: string;
  scheduled_time: string | null;
  time_slot: TimeSlotValue | null;
  status: AppointmentStatus;
  service_label: string | null;
  service_title: Record<string, string> | null;
  reminder_sent_for: Date | null;
};

/** Minutes the clinic's clock is ahead of UTC at `instant`. */
function zoneOffsetMinutes(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(instant));
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return Math.round((asUtc - Math.floor(instant / 60000) * 60000) / 60000);
}

/**
 * The instant a wall-clock time in the clinic's zone happens: `2026-03-29`,
 * `14:00` is 12:00 UTC in summer and 13:00 in winter.
 */
export function clinicInstant(dateIso: string, time: string, timeZone = CLINIC_TIME_ZONE): Date {
  const [year, month, day] = dateIso.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const wall = Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1, hour ?? 0, minute ?? 0);
  /* Guess with the offset at the wall time read as UTC, then correct once with
     the offset at the guess, which settles it across a clock change. */
  const guess = wall - zoneOffsetMinutes(wall, timeZone) * 60000;
  return new Date(wall - zoneOffsetMinutes(guess, timeZone) * 60000);
}

/** When the appointment starts, as the clinic's calendar would put it. */
export function appointmentStart(
  row: Pick<ReminderCandidate, "scheduled_date" | "scheduled_time" | "time_slot">,
): Date {
  const time = row.scheduled_time?.slice(0, 5) || (row.time_slot ? SLOT_START[row.time_slot] : SLOT_START.afternoon);
  return clinicInstant(row.scheduled_date, time);
}

/**
 * Whether a reminder is due at `now`: the appointment is still ahead, starts
 * within 12 hours, and has not been reminded for this start time.
 */
export function reminderDue(row: ReminderCandidate, now: Date): boolean {
  if (!REMINDED_STATUSES.includes(row.status)) return false;
  const start = appointmentStart(row).getTime();
  const left = start - now.getTime();
  if (left <= 0 || left > REMINDER_LEAD_MS) return false;
  return row.reminder_sent_for?.getTime() !== start;
}

/** `14:30` or `pasdite`, in the clinic's own words. */
function whenText(row: ReminderCandidate): string {
  if (row.scheduled_time) return row.scheduled_time.slice(0, 5);
  if (row.time_slot) {
    return { morning: "paradite", afternoon: "pasdite", evening: "në mbrëmje" }[row.time_slot];
  }
  return "pa orë të caktuar";
}

function dayText(dateIso: string, now: Date): string {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: CLINIC_TIME_ZONE }).format(now);
  const tomorrow = new Intl.DateTimeFormat("en-CA", { timeZone: CLINIC_TIME_ZONE }).format(
    new Date(now.getTime() + 24 * 60 * 60 * 1000),
  );
  if (dateIso === today) return "sot";
  if (dateIso === tomorrow) return "nesër";
  const [year, month, day] = dateIso.split("-");
  return `${day}.${month}.${year}`;
}

export type ReminderText = { title: string; body: string; lines: string[] };

/** What the notification and the email say, in Albanian. */
export function reminderText(row: ReminderCandidate, now: Date, link: string | null = null): ReminderText {
  const service = row.service_title?.sq || row.service_label || null;
  const when = `${dayText(row.scheduled_date, now)}, ${whenText(row)}`;
  const pending = row.status === "pending";

  return {
    title: `Kujtesë: ${row.patient_name}, ${when}`,
    body: [service, row.phone, pending ? "Ende pa konfirmuar" : null]
      .filter(Boolean)
      .join(" · "),
    lines: [
      `Takim ${when}.`,
      "",
      `Pacienti: ${row.patient_name}`,
      row.phone ? `Telefoni: ${row.phone}` : null,
      service ? `Shërbimi: ${service}` : null,
      `Statusi: ${pending ? "ende pa konfirmuar" : "i konfirmuar"}`,
      "",
      link ? `Hapeni në panel: ${link}` : null,
    ].filter((line): line is string => line !== null),
  };
}

export type ReminderRun =
  | { ok: true; due: number; sent: number; emailed: number }
  | { ok: false; reason: "migration_missing" };

/**
 * Sends every reminder that is due. Each appointment is claimed before
 * anything goes out, so two runs at the same moment cannot both send it.
 */
export async function sendDueReminders(now = new Date()): Promise<ReminderRun> {
  let rows: ReminderCandidate[];
  try {
    /* A wide date window on purpose (yesterday to two days ahead, in UTC
       dates); the exact 12-hour test is `reminderDue`, in the clinic's zone. */
    rows = await query<ReminderCandidate>(
      `select a.id, a.patient_name, a.phone, a.scheduled_date, a.scheduled_time,
              a.time_slot, a.status, a.service_label, s.title as service_title,
              a.reminder_sent_for
         from appointment a
         left join service s on s.id = a.service_id
        where a.status = any($1::text[])
          and a.scheduled_date between ($2::date - 1) and ($2::date + 2)`,
      [REMINDED_STATUSES, now.toISOString().slice(0, 10)],
    );
  } catch (error) {
    if ((error as { code?: string }).code === "42703") {
      return { ok: false, reason: "migration_missing" };
    }
    throw error;
  }

  const due = rows.filter((row) => reminderDue(row, now));
  const channel = resolveEmailChannel(process.env);
  let sent = 0;
  let emailed = 0;

  for (const row of due) {
    const start = appointmentStart(row);
    const claimed = await queryOne<{ id: string }>(
      `update appointment set reminder_sent_for = $2
        where id = $1 and reminder_sent_for is distinct from $2
        returning id`,
      [row.id, start],
    );
    if (!claimed) continue;
    sent += 1;

    const text = reminderText(
      row,
      now,
      adminHostConfigured() ? adminUrl(`/appointments/${row.id}`) : null,
    );

    await notifyDevices({
      title: text.title,
      body: text.body,
      url: `/appointments/${row.id}`,
      tag: `reminder-${row.id}`,
    });

    if (channel && (await sendReminderEmail(channel, text))) emailed += 1;
  }

  return { ok: true, due: due.length, sent, emailed };
}

async function sendReminderEmail(
  channel: NonNullable<ReturnType<typeof resolveEmailChannel>>,
  text: ReminderText,
): Promise<boolean> {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${channel.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: channel.from,
        to: [channel.to],
        subject: text.title,
        text: text.lines.join("\n"),
      }),
    });
    if (!response.ok) {
      console.error(`Reminder email failed: resend ${response.status}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Reminder email failed:", error);
    return false;
  }
}
