/**
 * Day arithmetic shared by the dashboard's date pickers.
 *
 * Dates are plain `YYYY-MM-DD` strings handled in UTC: a day has no time
 * zone, and doing it in local time is how a calendar ends up a day out around
 * a clock change.
 */

export function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function parseIso(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(value: string, days: number): string {
  const date = parseIso(value);
  date.setUTCDate(date.getUTCDate() + days);
  return toIso(date);
}

/** "2026-12-05" → "05.12.2026", the way dates are written across the dashboard. */
export function displayDate(value: string): string {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

/** The Monday of the week the day falls in. */
export function weekStart(value: string): string {
  const weekday = (parseIso(value).getUTCDay() + 6) % 7; // Monday = 0
  return addDays(value, -weekday);
}

export function monthBounds(value: string): [string, string] {
  const date = parseIso(value);
  const first = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
  return [toIso(first), toIso(last)];
}

/** The first of the given month, `month` counted from 0. */
export function monthStartOf(year: number, month: number): string {
  return toIso(new Date(Date.UTC(year, month, 1)));
}

/** Every day the month's grid shows, from the Monday before its first day. */
export function monthGrid(monthStart: string): string[] {
  const [, monthEnd] = monthBounds(monthStart);
  const days: string[] = [];
  for (let day = weekStart(monthStart); day <= monthEnd || days.length % 7 !== 0; day = addDays(day, 1)) {
    days.push(day);
  }
  return days;
}

/** Today in the browser's own calendar, for pickers not handed one by the server. */
export function localTodayIso(): string {
  const now = new Date();
  return toIso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}
