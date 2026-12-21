#!/usr/bin/env node
/**
 * Sends the appointment reminders that are due, once.
 *
 *   npm run reminders
 *
 * Calls the site's `/api/cron/reminders`, which notifies the clinic's phones
 * and emails the clinic 12 hours before each appointment. The GitHub workflow
 * `reminders.yml` runs this every 15 minutes; run it by hand to send what is
 * due right now.
 *
 * Needs, from the environment or .env.local / .env:
 *   CRON_SECRET     the same secret the site has
 *   REMINDERS_URL   the site's address, e.g. https://azalea-dent.org
 *                   (falls back to SITE_URL, then http://localhost:3000)
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

for (const name of [".env.local", ".env"]) {
  const file = join(root, name);
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)$/i.exec(line);
    if (!match) continue;
    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;
    process.env[key] = rawValue.trim().replace(/^["']|["']$/g, "");
  }
}

const secret = process.env.CRON_SECRET?.trim();
const base = (process.env.REMINDERS_URL || process.env.SITE_URL || "http://localhost:3000")
  .trim()
  .replace(/\/+$/, "");

if (!secret) {
  console.error("CRON_SECRET is not set. Set it here and on the site (see DEPLOYMENT.md).");
  process.exit(1);
}

const response = await fetch(`${base}/api/cron/reminders`, {
  method: "POST",
  headers: { Authorization: `Bearer ${secret}` },
});
const body = await response.text();

if (!response.ok) {
  console.error(`Reminders failed (${response.status}): ${body}`);
  process.exit(1);
}

const result = JSON.parse(body);
console.log(
  result.sent === 0
    ? "No reminders due."
    : `Sent ${result.sent} reminder(s); ${result.emailed} by email.`,
);
