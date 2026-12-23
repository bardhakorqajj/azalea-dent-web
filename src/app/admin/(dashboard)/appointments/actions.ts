"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getAdminDictionary } from "@/admin/get-dictionary";
import { getAdminLocale } from "@/admin/locale";
import { deleteWithUndo, withUndo } from "@/lib/db/trash";
import { requireAdminForAction, requireAdminMutation } from "@/lib/admin/auth";
import { scheduleChanged } from "@/lib/appointment-clashes";
import { clashesFor, describeClashes } from "@/lib/appointment-schedule";
import {
  clinicReplyAddress,
  confirmationForAppointment,
  confirmationTarget,
} from "@/lib/appointment-confirmation";
import { sendConfirmation, withEditedText } from "@/lib/confirmation";
import {
  bool,
  dateStr,
  Errors,
  errorState,
  isValidEmail,
  isValidPhone,
  optionalStr,
  positiveInt,
  str,
  textBlock,
  timeStr,
  type ActionState,
} from "@/lib/admin/forms";
import {
  createAppointment,
  getAppointment,
  recordAppointmentConfirmation,
  rescheduleAppointment,
  setAppointmentStatus,
  setAppointmentsPatient,
  updateAppointment,
  type AppointmentInput,
  type AppointmentWithNames,
} from "@/lib/db/repos/appointments";
import { createPatient, getPatient, patientForBooking } from "@/lib/db/repos/patients";
import { logActivity } from "@/lib/db/repos/activity";
import { asUuid } from "@/lib/db/sql";
import { APPOINTMENT_SOURCES, APPOINTMENT_STATUSES, oneOf, TIME_SLOTS } from "@/lib/db/types";

/**
 * Appointment mutations.
 *
 * Every one starts with `requireAdminMutation`, which checks the session, the
 * CSRF token and the request's origin together — a server action is reachable
 * by a direct POST, so the page having been rendered behind a guard proves
 * nothing about the request that arrives here.
 *
 * The public website's appointment form writes through the same repository,
 * which is why a request from a patient lands as an ordinary row the clinic
 * can confirm, reschedule and complete.
 */

/** Reads and validates the form. Shared by create and update. */
async function readForm(formData: FormData): Promise<
  | { ok: true; input: AppointmentInput }
  | { ok: false; state: ActionState }
> {
  const dict = getAdminDictionary(await getAdminLocale());
  const errors = new Errors();

  const patientName = str(formData, "patientName", 160);
  const phone = str(formData, "phone", 40);
  const email = str(formData, "email", 160);
  const scheduledDate = dateStr(formData, "scheduledDate");

  errors.require("patientName", patientName, dict);

  if (phone !== "" && !isValidPhone(phone)) {
    errors.add("phone", dict.errors.invalidPhone);
  }
  if (email !== "" && !isValidEmail(email)) {
    errors.add("email", dict.errors.invalidEmail);
  }
  /* A date is the one field an appointment cannot do without: without it there
     is nothing to put on the calendar. */
  if (!scheduledDate) errors.add("scheduledDate", dict.errors.invalidDate);

  const status = oneOf(APPOINTMENT_STATUSES, str(formData, "status", 20)) ?? "pending";
  const source = oneOf(APPOINTMENT_SOURCES, str(formData, "source", 20)) ?? "admin";
  const timeSlot = oneOf(TIME_SLOTS, str(formData, "timeSlot", 20));

  if (errors.any) {
    return { ok: false, state: errorState(dict.errors.body, errors.all) };
  }

  return {
    ok: true,
    input: {
      patientId: asUuid(formData.get("patientId")),
      patientName,
      phone: phone === "" ? null : phone,
      email: email === "" ? null : email,
      serviceId: asUuid(formData.get("serviceId")),
      serviceLabel: optionalStr(formData, "serviceLabel", 120),
      teamMemberId: asUuid(formData.get("teamMemberId")),
      scheduledDate: scheduledDate as string,
      scheduledTime: timeStr(formData, "scheduledTime"),
      timeSlot,
      durationMinutes: positiveInt(formData, "durationMinutes"),
      status,
      source,
      notes: textBlock(formData, "notes", 4000) || null,
      internalNotes: textBlock(formData, "internalNotes", 4000) || null,
    },
  };
}

/**
 * Holds a save back when the time clashes with another visit or the opening
 * hours, unless the person has seen the warning and chose "Save anyway".
 * Only bookings still to happen are checked, and an edit only when it moves
 * the visit or changes its doctor, so fixing a note never nags.
 */
async function clashGate(
  formData: FormData,
  input: AppointmentInput,
  existing: AppointmentWithNames | null,
): Promise<ActionState | null> {
  if (formData.get("allowClash") === "1") return null;
  if (input.status !== "pending" && input.status !== "confirmed") return null;

  const slot = {
    date: input.scheduledDate,
    time: input.scheduledTime,
    durationMinutes: input.durationMinutes,
    teamMemberId: input.teamMemberId,
  };
  if (
    existing &&
    !scheduleChanged(
      {
        date: existing.scheduled_date,
        time: existing.scheduled_time,
        durationMinutes: existing.duration_minutes,
        teamMemberId: existing.team_member_id,
      },
      slot,
    )
  ) {
    return null;
  }

  const clashes = await clashesFor({ ...slot, serviceId: input.serviceId }, existing?.id ?? null);
  if (clashes.length === 0) return null;

  const dict = getAdminDictionary(await getAdminLocale());
  return {
    status: "error",
    message: dict.appointments.clashConfirm,
    warnings: describeClashes(clashes, dict),
  };
}

/**
 * The form's live warning, asked as the date, time, doctor or length change.
 * Reads only; returns the sentences to show, none when the time is free.
 */
export async function checkAppointmentClashesAction(request: {
  id: string | null;
  date: string;
  time: string | null;
  durationMinutes: number | null;
  teamMemberId: string | null;
  serviceId: string | null;
}): Promise<string[]> {
  await requireAdminForAction();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(request.date)) return [];
  const time = request.time && /^([01]\d|2[0-3]):[0-5]\d$/.test(request.time) ? request.time : null;
  const duration =
    Number.isInteger(request.durationMinutes) && (request.durationMinutes ?? 0) > 0
      ? request.durationMinutes
      : null;

  const clashes = await clashesFor(
    {
      date: request.date,
      time,
      durationMinutes: duration,
      teamMemberId: asUuid(request.teamMemberId),
      serviceId: asUuid(request.serviceId),
    },
    asUuid(request.id),
  );
  return describeClashes(clashes, getAdminDictionary(await getAdminLocale()));
}

export type MoveResult =
  | { status: "moved" }
  | { status: "clash"; messages: string[] }
  | { status: "error"; message: string };

/**
 * The week calendar's drag: moves a visit to another day and time. A clash
 * comes back to be confirmed first, and is moved anyway with `force=1`.
 */
export async function moveAppointmentAction(formData: FormData): Promise<MoveResult> {
  await requireAdminMutation(formData);
  const dict = getAdminDictionary(await getAdminLocale());

  const id = asUuid(formData.get("id"));
  const date = dateStr(formData, "date");
  const time = timeStr(formData, "time");
  const existing = id ? await getAppointment(id) : null;
  if (!existing || !date || !time) return { status: "error", message: dict.errors.body };

  if (formData.get("force") !== "1") {
    const clashes = await clashesFor(
      {
        date,
        time,
        durationMinutes: existing.duration_minutes,
        teamMemberId: existing.team_member_id,
        serviceId: existing.service_id,
      },
      existing.id,
    );
    if (clashes.length > 0) return { status: "clash", messages: describeClashes(clashes, dict) };
  }

  await rescheduleAppointment(existing.id, date, time);
  revalidatePath("/admin", "layout");
  return { status: "moved" };
}

export async function createAppointmentAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminMutation(formData);

  const parsed = await readForm(formData);
  if (!parsed.ok) return parsed.state;

  const held = await clashGate(formData, parsed.input, null);
  if (held) return held;

  /* Offered as a checkbox on the form: file this visit against a patient
     record, reusing the existing one when its name and contact details both
     match, as a website booking does. */
  let patientId = parsed.input.patientId;
  if (!patientId && bool(formData, "createPatient")) {
    const existing = await patientForBooking({
      name: parsed.input.patientName,
      phone: parsed.input.phone,
      email: parsed.input.email,
    });
    patientId =
      existing?.id ??
      (await createPatient({
        fullName: parsed.input.patientName,
        phone: parsed.input.phone,
        email: parsed.input.email,
        dateOfBirth: null,
        address: null,
        notes: null,
      }));
  }

  const id = await createAppointment({ ...parsed.input, patientId });

  await logActivity({
    kind: "appointment.created",
    summary: `${parsed.input.patientName} — ${parsed.input.scheduledDate}`,
    entity: "appointment",
    entityId: id,
  });

  revalidatePath("/admin", "layout");
  redirect(`/appointments/${id}?notice=saved`);
}

export async function updateAppointmentAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminMutation(formData);

  const id = asUuid(formData.get("id"));
  if (!id) return errorState(getAdminDictionary(await getAdminLocale()).errors.notFound);

  const parsed = await readForm(formData);
  if (!parsed.ok) return parsed.state;

  const held = await clashGate(formData, parsed.input, await getAppointment(id));
  if (held) return held;

  await updateAppointment(id, parsed.input);

  revalidatePath("/admin", "layout");
  redirect(`/appointments/${id}?notice=saved`);
}

/** The one-click status buttons on the detail page. */
export async function setAppointmentStatusAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);

  const id = asUuid(formData.get("id"));
  const status = oneOf(APPOINTMENT_STATUSES, formData.get("status"));
  if (!id || !status) return;

  const before = await getAppointment(id);
  /* False when it already had this status: a second press of the same
     button, which must not log or send anything a second time. */
  const changed = await setAppointmentStatus(id, status);

  if (before && changed) {
    await logActivity({
      kind: "appointment.status_changed",
      summary: `${before.patient_name}: ${before.status} → ${status}`,
      entity: "appointment",
      entityId: id,
    });
  }

  /* Confirming offers to tell the patient, ticked by default. Every other
     status change is silent: there is no cancellation or reminder message. */
  let notice = "saved";
  if (before && changed && status === "confirmed" && formData.get("notify") === "on") {
    notice = await deliverConfirmation({ ...before, status }, editedText(formData));
  }

  revalidatePath("/admin", "layout");

  /* From a row in the list, back to the list as it was filtered. Only a path
     in this section is followed, never another site. */
  const back = formData.get("back");
  if (typeof back === "string" && /^\/appointments(\?|$)/.test(back)) {
    redirect(`${back}${back.includes("?") ? "&" : "?"}notice=${notice}`);
  }
  redirect(`/appointments/${id}?notice=${notice}`);
}

/** "Send the confirmation" / "Send again" on a confirmed appointment. */
export async function sendConfirmationAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);

  const id = asUuid(formData.get("id"));
  if (!id) redirect("/appointments");

  const appointment = await getAppointment(id);
  if (!appointment) redirect("/appointments");

  const notice =
    appointment.status === "confirmed"
      ? await deliverConfirmation(appointment, editedText(formData))
      : "error";

  revalidatePath("/admin", "layout");
  redirect(`/appointments/${id}?notice=${notice}`);
}

/**
 * "I sent it on WhatsApp". WhatsApp is opened from the dashboard but sent by
 * a person on their phone, so only that person can say it went.
 */
export async function markConfirmationWhatsappAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);

  const id = asUuid(formData.get("id"));
  if (!id) redirect("/appointments");

  const appointment = await getAppointment(id);
  if (!appointment) redirect("/appointments");

  const recorded = await recordAppointmentConfirmation(
    id,
    ["whatsapp"],
    confirmationTarget(appointment),
  );
  if (recorded) {
    await logActivity({
      kind: "appointment.confirmation_sent",
      summary: `${appointment.patient_name}: whatsapp`,
      entity: "appointment",
      entityId: id,
      meta: { channels: ["whatsapp"] },
    });
  }

  revalidatePath("/admin", "layout");
  redirect(`/appointments/${id}?notice=${recorded ? "confirmation_sent" : "confirmation_unrecorded"}`);
}

/** The message as edited on the appointment page, or "" when it was not. */
function editedText(formData: FormData): string {
  return textBlock(formData, "message", 2_000);
}

/**
 * Sends the confirmation on every channel that can reach the patient, records
 * the ones that worked, and names the notice the page should show.
 */
async function deliverConfirmation(
  appointment: AppointmentWithNames,
  edited = "",
): Promise<string> {
  const message = withEditedText(await confirmationForAppointment(appointment), edited);
  const contact = { email: appointment.email, phone: appointment.phone };

  const results = await sendConfirmation(message, contact, {
    replyTo: await clinicReplyAddress(),
  });
  for (const result of results) {
    if (!result.ok) {
      console.error(`Confirmation ${result.channel} failed for ${appointment.id}: ${result.error}`);
    }
  }

  const sent = results.filter((result) => result.ok).map((result) => result.channel);
  if (results.length === 0) return "confirmation_none";
  if (sent.length === 0) return "confirmation_failed";

  const recorded = await recordAppointmentConfirmation(
    appointment.id,
    sent,
    confirmationTarget(appointment),
  );
  await logActivity({
    kind: "appointment.confirmation_sent",
    summary: `${appointment.patient_name}: ${sent.join(", ")}`,
    entity: "appointment",
    entityId: appointment.id,
    meta: { channels: sent, locale: message.locale },
  });

  if (!recorded) return "confirmation_unrecorded";
  return sent.length < results.length ? "confirmation_partial" : "confirmation_sent";
}

export async function deleteAppointmentAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);

  const id = asUuid(formData.get("id"));
  if (!id) redirect("/appointments");

  const result = await deleteWithUndo("appointment", id);

  revalidatePath("/admin", "layout");
  redirect(withUndo("/appointments?notice=deleted", result));
}

/** Creates a patient record from a request that arrived without one. */
export async function createPatientFromAppointmentAction(
  formData: FormData,
): Promise<void> {
  await requireAdminMutation(formData);

  const id = asUuid(formData.get("id"));
  if (!id) redirect("/appointments");

  const appointment = await getAppointment(id);
  if (!appointment) redirect("/appointments");

  /* A new record, always: the records this booking may already belong to
     are listed beside the button, each with its own "Link". */
  const patientId = await createPatient({
    fullName: appointment.patient_name,
    phone: appointment.phone,
    email: appointment.email,
    dateOfBirth: null,
    address: null,
    notes: null,
  });
  await setAppointmentsPatient([id], patientId, { replace: true });

  revalidatePath("/admin", "layout");
  redirect(`/patients/${patientId}?notice=saved`);
}

/** Files an appointment under an existing patient record, or takes it out. */
export async function linkAppointmentPatientAction(formData: FormData): Promise<void> {
  await requireAdminMutation(formData);

  const id = asUuid(formData.get("id"));
  if (!id) redirect("/appointments");
  /* No patient id means "unlink". */
  const patientId = asUuid(formData.get("patientId"));
  if (patientId && !(await getPatient(patientId))) redirect(`/appointments/${id}?notice=error`);

  await setAppointmentsPatient([id], patientId, { replace: true });

  revalidatePath("/admin", "layout");
  redirect(`/appointments/${id}?notice=saved`);
}
