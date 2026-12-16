import { clinic, type OpeningHours, type Weekday } from "@/content/clinic";
import type { Locale } from "@/i18n/config";

const WEEKDAY_ORDER: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

const WEEKDAY_LABELS: Record<Locale, Record<Weekday, string>> = {
  sq: {
    mon: "E hënë",
    tue: "E martë",
    wed: "E mërkurë",
    thu: "E enjte",
    fri: "E premte",
    sat: "E shtunë",
    sun: "E diel",
  },
  en: {
    mon: "Monday",
    tue: "Tuesday",
    wed: "Wednesday",
    thu: "Thursday",
    fri: "Friday",
    sat: "Saturday",
    sun: "Sunday",
  },
  de: {
    mon: "Montag",
    tue: "Dienstag",
    wed: "Mittwoch",
    thu: "Donnerstag",
    fri: "Freitag",
    sat: "Samstag",
    sun: "Sonntag",
  },
};

/** Schema.org day names, used for `openingHoursSpecification`. */
const SCHEMA_DAYS: Record<Weekday, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

/** "E hënë - E premte" for a run of days, or a single day name. */
export function formatDayRange(days: Weekday[], locale: Locale): string {
  const labels = WEEKDAY_LABELS[locale];
  const sorted = [...days].sort(
    (a, b) => WEEKDAY_ORDER.indexOf(a) - WEEKDAY_ORDER.indexOf(b),
  );
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (!first || !last) return "";
  if (sorted.length === 1) return labels[first];

  const isContiguous = sorted.every(
    (day, index) => WEEKDAY_ORDER.indexOf(day) === WEEKDAY_ORDER.indexOf(first) + index,
  );
  if (isContiguous) return `${labels[first]} - ${labels[last]}`;
  return sorted.map((day) => labels[day]).join(", ");
}

export function formatHours(rule: OpeningHours, closedLabel: string): string {
  if (!rule.opens || !rule.closes) return closedLabel;
  return `${rule.opens} - ${rule.closes}`;
}

export function hasHours(): boolean {
  return clinic.hours.length > 0;
}

/** Schema.org `OpeningHoursSpecification[]`, or undefined when unknown. */
export function openingHoursSchema() {
  if (clinic.hours.length === 0) return undefined;
  return clinic.hours
    .filter((rule) => rule.opens && rule.closes)
    .map((rule) => ({
      "@type": "OpeningHoursSpecification" as const,
      dayOfWeek: rule.days.map((day) => SCHEMA_DAYS[day]),
      opens: rule.opens as string,
      closes: rule.closes as string,
    }));
}

/** The clinic's time zone: Kosovo keeps Central European Time. */
export const CLINIC_TIME_ZONE = "Europe/Belgrade";

const WEEKDAY_FROM_SHORT: Record<string, Weekday> = {
  Mon: "mon",
  Tue: "tue",
  Wed: "wed",
  Thu: "thu",
  Fri: "fri",
  Sat: "sat",
  Sun: "sun",
};

/** The weekday and `HH:MM` it is in Prishtina at `now`, wherever the visitor is. */
export function clinicClock(now: Date): { day: Weekday; time: string } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: CLINIC_TIME_ZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    day: WEEKDAY_FROM_SHORT[get("weekday")] ?? "mon",
    time: `${get("hour")}:${get("minute")}`,
  };
}

/**
 * Whether the clinic is open at `now`, and the hours that apply today (or,
 * on a closed day, the first opening hours of the week) for the status label.
 */
export function openStatus(
  now: Date,
  hours: OpeningHours[] = clinic.hours,
): { open: boolean; rule: OpeningHours | null } {
  const { day, time } = clinicClock(now);
  const today = hours.find((rule) => rule.days.includes(day) && rule.opens && rule.closes);
  if (today && today.opens && today.closes) {
    return { open: time >= today.opens && time < today.closes, rule: today };
  }
  return { open: false, rule: hours.find((rule) => rule.opens && rule.closes) ?? null };
}
