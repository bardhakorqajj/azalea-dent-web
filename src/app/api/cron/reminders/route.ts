import { timingSafeEqual } from "node:crypto";

import { NextResponse } from "next/server";

import { isDatabaseConfigured } from "@/lib/db/client";
import { sendDueReminders } from "@/lib/reminders";

/**
 * Sends the reminders that have come due: a notification on the clinic's
 * phones and an email, 12 hours before each appointment (`lib/reminders.ts`).
 *
 * Called on a schedule — the GitHub workflow `reminders.yml`, `npm run
 * reminders`, or Vercel Cron — every few minutes. It needs the secret in
 * `CRON_SECRET`, sent as `Authorization: Bearer <secret>` (what Vercel Cron
 * sends), so nobody else can trigger it; without the variable set it refuses
 * every call.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorised(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function run(request: Request): Promise<NextResponse> {
  if (!process.env.CRON_SECRET?.trim()) {
    return NextResponse.json({ ok: false, error: "CRON_SECRET is not set" }, { status: 503 });
  }
  if (!authorised(request)) {
    return NextResponse.json({ ok: false, error: "unauthorised" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "database not configured" }, { status: 503 });
  }

  const result = await sendDueReminders();
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: "run `npm run db:migrate`: migration 0005 is missing" },
      { status: 503 },
    );
  }
  return NextResponse.json(result);
}

export const GET = run;
export const POST = run;
