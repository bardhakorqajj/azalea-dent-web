"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import type { AdminDictionary } from "@/admin/get-dictionary";
import { DatePickerField } from "@/components/admin/DatePickerField";
import {
  CheckboxField,
  SelectField,
  TextField,
  TextareaField,
  TimeField,
  type SelectOption,
} from "@/components/admin/Fields";
import { FormColumns, FormErrorBanner, FormFooter } from "@/components/admin/FormChrome";
import { useKeepValuesOnError } from "@/components/admin/useKeepValuesOnError";
import { Callout, Card, CardBody, CardHeader, buttonClass } from "@/components/admin/Ui";
import { idleState, type ActionState } from "@/lib/admin/forms";
import { scheduleChanged } from "@/lib/appointment-clashes";
import type { AppointmentRow } from "@/lib/db/types";

import { checkAppointmentClashesAction } from "./actions";

/**
 * The create/edit form for one appointment.
 *
 * A client component so `useActionState` can put each field's error next to
 * the field itself. The inputs are uncontrolled — `defaultValue` throughout —
 * so a failed submit keeps what was typed without a controlled-input dance,
 * and the form still posts before hydration.
 */

export type AppointmentFormLabels = {
  appointments: AdminDictionary["appointments"];
  common: AdminDictionary["common"];
};

export function AppointmentForm({
  action,
  labels,
  csrfToken,
  appointment,
  serviceOptions,
  teamOptions,
  cancelHref,
  columns = false,
  defaults,
}: {
  action: (previous: ActionState, formData: FormData) => Promise<ActionState>;
  labels: AppointmentFormLabels;
  csrfToken: string;
  /** Absent when creating. */
  appointment?: AppointmentRow;
  serviceOptions: SelectOption[];
  teamOptions: SelectOption[];
  cancelHref: string;
  /** Notes in a side column, for a page that gives the form the full width. */
  columns?: boolean;
  /** A new appointment's day and time, e.g. from a click on the week calendar. */
  defaults?: { date?: string; time?: string };
}) {
  const [state, formAction] = useActionState(action, idleState);
  const keepValues = useKeepValuesOnError(state);
  const errors = state.fieldErrors ?? {};
  const { appointments: t, common } = labels;
  const formRef = useRef<HTMLFormElement>(null);
  const allowRef = useRef<HTMLInputElement>(null);
  const liveWarnings = useClashCheck(formRef, appointment?.id ?? null);
  /* Held in the browser when the live check already shows a clash, so
     nothing typed is lost to a round trip; the server holds it otherwise. */
  const [heldHere, setHeldHere] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  const heldWarnings =
    heldHere && liveWarnings.length > 0
      ? liveWarnings
      : state.status === "error"
        ? state.warnings
        : undefined;
  const heldMessage = heldHere ? t.clashConfirm : state.message;

  useEffect(() => {
    if (heldHere) bannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [heldHere]);

  const statusOptions: SelectOption[] = [
    { value: "pending", label: t.statusPending },
    { value: "confirmed", label: t.statusConfirmed },
    { value: "completed", label: t.statusCompleted },
    { value: "cancelled", label: t.statusCancelled },
    { value: "no_show", label: t.statusNoShow },
  ];

  const sourceOptions: SelectOption[] = [
    { value: "admin", label: t.sourceAdmin },
    { value: "website", label: t.sourceWebsite },
    { value: "phone", label: t.sourcePhone },
    { value: "walk_in", label: t.sourceWalkIn },
  ];

  const slotOptions: SelectOption[] = [
    { value: "morning", label: t.slotMorning },
    { value: "afternoon", label: t.slotAfternoon },
    { value: "evening", label: t.slotEvening },
  ];

  return (
    <form
      ref={formRef}
      action={formAction}
      onReset={keepValues}
      className="space-y-5"
      noValidate
      onSubmit={(event) => {
        if (allowRef.current?.value === "1" || liveWarnings.length === 0) return;
        /* An edit that leaves the day, time, length and doctor alone is not
           held, as on the server: fixing a note never asks. */
        if (appointment) {
          const data = new FormData(event.currentTarget);
          const value = (name: string) => {
            const raw = data.get(name);
            return typeof raw === "string" && raw !== "" ? raw : null;
          };
          const unchanged = !scheduleChanged(
            {
              date: appointment.scheduled_date,
              time: appointment.scheduled_time,
              durationMinutes: appointment.duration_minutes,
              teamMemberId: appointment.team_member_id,
            },
            {
              date: value("scheduledDate") ?? "",
              time: value("scheduledTime"),
              durationMinutes: Number(value("durationMinutes")) || null,
              teamMemberId: value("teamMemberId"),
            },
          );
          if (unchanged) return;
        }
        event.preventDefault();
        setHeldHere(true);
      }}
    >
      <input type="hidden" name="csrf" value={csrfToken} />
      <input ref={allowRef} type="hidden" name="allowClash" defaultValue="" />
      {appointment && <input type="hidden" name="id" value={appointment.id} />}
      {appointment?.patient_id && (
        <input type="hidden" name="patientId" value={appointment.patient_id} />
      )}

      {heldWarnings && heldWarnings.length > 0 ? (
        /* The save was held back for a clash: say why, and let it through. */
        <div ref={bannerRef}>
          <Callout tone="warning" title={t.clashTitle}>
            <p>{heldMessage}</p>
            <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
              {heldWarnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
            <div className="mt-2.5">
              {/* Not a submit button: it would become the form's first, and
                  Enter in any field would save past the warning. */}
              <button
                type="button"
                onClick={() => {
                  if (allowRef.current) allowRef.current.value = "1";
                  formRef.current?.requestSubmit();
                }}
                className={buttonClass("secondary", "sm")}
              >
                {t.saveAnyway}
              </button>
            </div>
          </Callout>
        </div>
      ) : (
        <FormErrorBanner message={state.status === "error" ? state.message : undefined} />
      )}

      {/* Side by side on the new-appointment page; stacked where the form
          sits inside the appointment page's own column. */}
      <FormColumns
        main={
          <>
            <Card>
              <CardHeader title={t.patient} />
              <CardBody className="space-y-4">
                <TextField
                  name="patientName"
                  label={t.patientName}
                  required
                  defaultValue={appointment?.patient_name}
                  error={errors.patientName}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    name="phone"
                    label={common.phone}
                    type="tel"
                    defaultValue={appointment?.phone}
                    error={errors.phone}
                  />
                  <TextField
                    name="email"
                    label={common.email}
                    type="email"
                    defaultValue={appointment?.email}
                    error={errors.email}
                  />
                </div>

                {!appointment && (
                  <CheckboxField
                    name="createPatient"
                    label={t.createPatientFromRequest}
                    hint={t.linkedPatient}
                  />
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader title={t.detailsTitle} />
              <CardBody className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <DatePickerField
                    name="scheduledDate"
                    label={t.scheduledDate}
                    labels={common}
                    required
                    defaultValue={appointment?.scheduled_date ?? defaults?.date}
                    error={errors.scheduledDate}
                  />
                  <TimeField
                    name="scheduledTime"
                    label={t.scheduledTime}
                    labels={common}
                    defaultValue={appointment?.scheduled_time ?? defaults?.time}
                    hint={t.noTime}
                    error={errors.scheduledTime}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField
                    name="timeSlot"
                    label={t.timeSlot}
                    options={slotOptions}
                    placeholder={common.none}
                    defaultValue={appointment?.time_slot}
                  />
                  <TextField
                    name="durationMinutes"
                    label={t.durationLabel}
                    type="number"
                    min={5}
                    step={5}
                    defaultValue={appointment?.duration_minutes}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField
                    name="serviceId"
                    label={t.service}
                    options={serviceOptions}
                    placeholder={t.serviceOther}
                    defaultValue={appointment?.service_id}
                  />
                  <SelectField
                    name="teamMemberId"
                    label={t.teamMember}
                    options={teamOptions}
                    placeholder={t.anyTeamMember}
                    defaultValue={appointment?.team_member_id}
                  />
                </div>

                {liveWarnings.length > 0 && (
                  <div aria-live="polite">
                    <Callout tone="warning" title={t.clashTitle}>
                      <ul className="space-y-0.5">
                        {liveWarnings.map((warning) => (
                          <li key={warning}>{warning}</li>
                        ))}
                      </ul>
                    </Callout>
                  </div>
                )}

                {/* Kept so a website request that named no known service still says
                    what the patient asked for. */}
                <TextField
                  name="serviceLabel"
                  label={`${t.service} (${common.optional})`}
                  defaultValue={appointment?.service_label}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField
                    name="status"
                    label={common.status}
                    options={statusOptions}
                    defaultValue={appointment?.status ?? "pending"}
                  />
                  <SelectField
                    name="source"
                    label={t.source}
                    options={sourceOptions}
                    defaultValue={appointment?.source ?? "admin"}
                  />
                </div>
              </CardBody>
            </Card>
            {!columns && (
              <>
                <Card>
                  <CardHeader title={common.notes} />
                  <CardBody className="space-y-4">
                    <TextareaField
                      name="notes"
                      label={t.patientNotes}
                      rows={3}
                      defaultValue={appointment?.notes}
                    />
                    <TextareaField
                      name="internalNotes"
                      label={t.internalNotes}
                      hint={t.internalNotesHint}
                      rows={3}
                      defaultValue={appointment?.internal_notes}
                    />
                  </CardBody>
                </Card>
              </>
            )}
          </>
        }
        aside={columns ? (
          <>
            <Card>
              <CardHeader title={common.notes} />
              <CardBody className="space-y-4">
                <TextareaField
                  name="notes"
                  label={t.patientNotes}
                  rows={3}
                  defaultValue={appointment?.notes}
                />
                <TextareaField
                  name="internalNotes"
                  label={t.internalNotes}
                  hint={t.internalNotesHint}
                  rows={3}
                  defaultValue={appointment?.internal_notes}
                />
              </CardBody>
            </Card>
          </>
        ) : undefined}
        footer={
          <FormFooter
            saveLabel={common.save}
            savingLabel={common.saving}
            cancelHref={cancelHref}
            cancelLabel={common.cancel}
          />
        }
      />
    </form>
  );
}

/**
 * Asks the server, as the day, time, length, doctor, service or status
 * change, whether the time clashes with another visit or the opening hours.
 * Only a warning: the save itself checks again and asks to confirm.
 *
 * Listens for `change` on the whole form, which the custom pickers fire too
 * (`useAnnounceChange`), and for typing in the length field.
 */
function useClashCheck(
  formRef: React.RefObject<HTMLFormElement | null>,
  appointmentId: string | null,
): string[] {
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const watched = ["scheduledDate", "scheduledTime", "durationMinutes", "teamMemberId", "serviceId", "status"];
    let timer: ReturnType<typeof setTimeout> | undefined;
    let latest = 0;

    function check() {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        if (!form) return;
        const data = new FormData(form);
        const field = (name: string) => {
          const value = data.get(name);
          return typeof value === "string" && value !== "" ? value : null;
        };
        const date = field("scheduledDate");
        const status = field("status");
        const request = ++latest;
        if (!date || (status !== "pending" && status !== "confirmed")) {
          setWarnings([]);
          return;
        }
        const duration = Number(field("durationMinutes"));
        try {
          const result = await checkAppointmentClashesAction({
            id: appointmentId,
            date,
            time: field("scheduledTime"),
            durationMinutes: Number.isInteger(duration) && duration > 0 ? duration : null,
            teamMemberId: field("teamMemberId"),
            serviceId: field("serviceId"),
          });
          if (request === latest) setWarnings(result);
        } catch {
          /* A failed check is not worth an error: the save checks again. */
        }
      }, 300);
    }

    function onEvent(event: Event) {
      const target = event.target;
      if (target instanceof HTMLInputElement && watched.includes(target.name)) check();
    }

    form.addEventListener("change", onEvent);
    form.addEventListener("input", onEvent);
    check();
    return () => {
      clearTimeout(timer);
      form.removeEventListener("change", onEvent);
      form.removeEventListener("input", onEvent);
    };
  }, [formRef, appointmentId]);

  return warnings;
}
