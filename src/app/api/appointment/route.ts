import { after, NextResponse } from "next/server";

import { isLocale, defaultLocale } from "@/i18n/config";
import { sq } from "@/i18n/dictionaries/sq";
import { resolveChannels, type Channel } from "@/lib/delivery";
import { notifyDevices } from "@/lib/push-notify";
import { isDatabaseConfigured } from "@/lib/db/client";
import { logActivity } from "@/lib/db/repos/activity";
import { createAppointment, recordAppointmentReferral } from "@/lib/db/repos/appointments";
import { patientForBooking } from "@/lib/db/repos/patients";
import { getServiceBySlug } from "@/lib/db/repos/services";
import { publicServices } from "@/lib/public/services";
import {
  validateAppointment,
  hasErrors,
  type AppointmentRequest,
} from "@/lib/appointment";
import { isReferral } from "@/lib/referral";

/**
 * Appointment requests.
 *
 * Delivery is configured entirely through environment variables, and every
 * configured channel is used, so a request can reach both the clinic inbox and
 * the clinic phone at once:
 *
 *   RESEND_API_KEY                     → emails the request (to the clinic
 *                                        address unless APPOINTMENT_TO_EMAIL
 *                                        overrides it)
 *   TWILIO_ACCOUNT_SID + AUTH_TOKEN
 *     + TWILIO_FROM_NUMBER             → texts the request (to the clinic
 *                                        number unless APPOINTMENT_SMS_TO
 *                                        overrides it)
 *   APPOINTMENT_WEBHOOK_URL            → POSTs the request as JSON
 *
 * With none configured the route answers 501 and the form tells the patient
 * plainly that nothing was sent, offering WhatsApp, Viber and Instagram
 * instead. It never reports success for a request that went nowhere.
 *
 * Every request is also written into the clinic's dashboard as a pending
 * appointment, which is what makes the two halves of this application one
 * system: the request the patient submits is the row the clinic confirms,
 * reschedules and completes. That write is attempted first and never allowed
 * to fail the response — if the database is unreachable, the email and the
 * text still go out, because a patient's request must not be lost to an
 * outage in a system they cannot see.
 */

export const runtime = "nodejs";

/** Best-effort throttle. Serverless instances are short-lived, so this trims
 *  obvious floods rather than acting as a hard guarantee. */
const RATE_LIMIT = { windowMs: 60_000, max: 5 };
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + RATE_LIMIT.windowMs });
    return false;
  }

  entry.count += 1;
  if (hits.size > 500) {
    for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k);
  }
  return entry.count > RATE_LIMIT.max;
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

function clean(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

type Payload = {
  appointment: AppointmentRequest;
  serviceLabel: string;
  locale: string;
  /** Full text for the email body. */
  summary: string;
  /** Compact text for a single SMS segment where possible. */
  sms: string;
};

async function deliver(channel: Channel, payload: Payload): Promise<void> {
  if (channel.kind === "email") {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${channel.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: channel.from,
        to: [channel.to],
        subject: `Kërkesë për takim: ${payload.appointment.name} (${payload.serviceLabel})`,
        text: payload.summary,
        ...(payload.appointment.email
          ? { reply_to: payload.appointment.email }
          : {}),
      }),
    });
    if (!response.ok) throw new Error(`resend ${response.status}: ${await response.text()}`);
    return;
  }

  if (channel.kind === "sms") {
    const body = new URLSearchParams({
      To: channel.to,
      From: channel.from,
      Body: payload.sms,
    });
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${channel.accountSid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(
            `${channel.accountSid}:${channel.authToken}`,
          ).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
      },
    );
    if (!response.ok) throw new Error(`twilio ${response.status}: ${await response.text()}`);
    return;
  }

  const response = await fetch(channel.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload.appointment,
      serviceLabel: payload.serviceLabel,
      locale: payload.locale,
    }),
  });
  if (!response.ok) throw new Error(`webhook ${response.status}`);
}

export async function POST(request: Request) {
  if (rateLimited(clientKey(request))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let parsed: unknown;
  try {
    parsed = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const body = parsed as Record<string, unknown>;
  const localeInput = clean(body.locale, 5);
  const locale = isLocale(localeInput) ? localeInput : defaultLocale;

  const appointment: AppointmentRequest = {
    name: clean(body.name, 120),
    phone: clean(body.phone, 40),
    email: clean(body.email, 160),
    service: clean(body.service, 60),
    date: clean(body.date, 10),
    /* 24h "HH:MM" from the form's time picker, or empty when the patient has
       no preference. Validated below; never trusted as a label. */
    time: clean(body.time, 5),
    message: clean(body.message, 2000),
    /* Optional. Anything that is not one of the offered answers is dropped
       rather than refused: the question must never block a booking. */
    referral: isReferral(body.referral) ? body.referral : "",
    consent: body.consent === true,
  };

  /* The treatments on offer right now: the ones the site ships with until the
     clinic keeps its own list in the dashboard, and that list afterwards. The
     form is built from exactly this, so what a patient can choose is what
     this accepts — and a treatment the clinic has removed is refused. */
  const offered = await publicServices();

  // Re-validate on the server: the client check is a convenience, not a gate.
  const errors = validateAppointment(
    appointment,
    new Date(),
    offered.map((service) => service.slug),
  );
  if (hasErrors(errors)) {
    return NextResponse.json({ error: "validation", fields: errors }, { status: 422 });
  }

  /* The clinic reads these messages, so they are written in Albanian whichever
     language the patient used. Only the note at the end records that, so a
     reply can be sent in the right language. */
  const service = offered.find((entry) => entry.slug === appointment.service);
  const serviceLabel = service
    ? service.title.sq
    : appointment.service === "other"
      ? sq.appointment.form.serviceOther
      : appointment.service;

  const summary = [
    `Emri:     ${appointment.name}`,
    `Telefoni: ${appointment.phone}`,
    appointment.email ? `Email:    ${appointment.email}` : null,
    `Trajtimi: ${serviceLabel}`,
    `Data:     ${appointment.date}`,
    appointment.time ? `Ora:      ${appointment.time}` : null,
    isReferral(appointment.referral)
      ? `Si na gjeti: ${sq.appointment.form.referralOptions[appointment.referral]}`
      : null,
    appointment.message ? `\nMesazhi:\n${appointment.message}` : null,
    `\nDërguar nga faqja (${locale.toUpperCase()}) më ${new Date().toISOString()}.`,
  ]
    .filter(Boolean)
    .join("\n");

  const sms = [
    `Azalea Dent - kerkese e re`,
    `${appointment.name}, ${appointment.phone}`,
    `${serviceLabel}, ${appointment.date}${appointment.time ? ` ${appointment.time}` : ""}`,
  ].join("\n");

  /* Recorded in the dashboard before anything is delivered, so the clinic has
     the request even if every delivery channel fails. */
  const recordedId = await recordInDashboard(appointment, serviceLabel, locale);

  /* The clinic's phones, once the patient has their answer. Only for a
     request that is in the dashboard, since that is what the tap opens. */
  if (recordedId) {
    after(() =>
      notifyDevices({
        title: "Kërkesë e re për takim",
        body: [
          appointment.name,
          serviceLabel,
          `${appointment.date}${appointment.time ? ` ${appointment.time}` : ""}`,
        ].join(" · "),
        url: `/appointments/${recordedId}`,
        tag: `appointment-${recordedId}`,
      }),
    );
  }

  const channels = resolveChannels(process.env);

  // Nothing is configured to receive the request: say so rather than pretend.
  if (channels.length === 0) {
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }

  const payload: Payload = { appointment, serviceLabel, locale, summary, sms };

  // Every configured channel is tried, so a failing SMS provider cannot stop
  // the email from arriving.
  const results = await Promise.allSettled(
    channels.map((channel) => deliver(channel, payload)),
  );

  const delivered = channels.filter((_, i) => results[i]?.status === "fulfilled");
  results.forEach((result, i) => {
    if (result.status === "rejected") {
      console.error(`Appointment delivery failed via ${channels[i]?.kind}:`, result.reason);
    }
  });

  if (delivered.length === 0) {
    return NextResponse.json({ error: "delivery_failed" }, { status: 502 });
  }

  return NextResponse.json({
    ok: true,
    delivered: delivered.map((channel) => channel.kind),
  });
}

/**
 * Writes the request into the dashboard as a pending appointment.
 *
 * Best effort by design: it is wrapped so that no database problem can turn a
 * patient's booking request into an error page. The email and the text are the
 * channels the clinic actually watches today, and they must still go out.
 *
 * The request is linked to an existing patient record when the phone number or
 * email matches one — so a returning patient's history stays in one place
 * rather than accumulating a record per booking. No new patient record is
 * created here: whether a website enquiry becomes a patient is the clinic's
 * decision, and there is a button for it on the appointment.
 */
async function recordInDashboard(
  appointment: AppointmentRequest,
  serviceLabel: string,
  locale: string,
): Promise<string | null> {
  if (!isDatabaseConfigured()) return null;

  try {
    const service = await getServiceBySlug(appointment.service);
    /* Filed under a patient only when name and phone or email all match one
       record; anything less certain is offered on the appointment's page. */
    const patient = await patientForBooking({
      name: appointment.name,
      phone: appointment.phone,
      email: appointment.email,
    });

    const id = await createAppointment({
      patientId: patient?.id ?? null,
      patientName: appointment.name,
      phone: appointment.phone || null,
      email: appointment.email || null,
      serviceId: service?.id ?? null,
      /* Kept whether or not the service is a known row, so the clinic can read
         what was asked for even if the service is later renamed or removed. */
      serviceLabel,
      teamMemberId: null,
      scheduledDate: appointment.date,
      /* The time the patient asked for, which the clinic confirms or moves.
         Part-of-day slots are a dashboard field now: the website asks for an
         exact time, so nothing here sets one. */
      scheduledTime: appointment.time || null,
      timeSlot: null,
      durationMinutes: null,
      status: "pending",
      source: "website",
      notes: appointment.message || null,
      internalNotes: null,
      locale,
    });

    /* Separate from the insert, so an unapplied migration loses only this
       answer (it is still in the email), never the appointment. */
    if (appointment.referral) await recordAppointmentReferral(id, appointment.referral);

    await logActivity({
      kind: "appointment.requested",
      summary: `${appointment.name} — ${serviceLabel}, ${appointment.date}`,
      entity: "appointment",
      entityId: id,
      meta: { source: "website", locale },
    });

    return id;
  } catch (error) {
    console.error(
      "Recording the appointment request in the dashboard failed; " +
        "it is still being delivered by the configured channels:",
      error,
    );
    return null;
  }
}
