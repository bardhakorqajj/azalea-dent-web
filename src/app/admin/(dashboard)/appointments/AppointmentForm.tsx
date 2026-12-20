"use client";

import { useActionState } from "react";

import type { AdminDictionary } from "@/admin/get-dictionary";
import {
  CheckboxField,
  SelectField,
  TextField,
  TextareaField,
  type SelectOption,
} from "@/components/admin/Fields";
import { FormColumns, FormErrorBanner, FormFooter } from "@/components/admin/FormChrome";
import { Card, CardBody, CardHeader } from "@/components/admin/Ui";
import { idleState, type ActionState } from "@/lib/admin/forms";
import type { AppointmentRow } from "@/lib/db/types";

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
}) {
  const [state, formAction] = useActionState(action, idleState);
  const errors = state.fieldErrors ?? {};
  const { appointments: t, common } = labels;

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
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="csrf" value={csrfToken} />
      {appointment && <input type="hidden" name="id" value={appointment.id} />}
      {appointment?.patient_id && (
        <input type="hidden" name="patientId" value={appointment.patient_id} />
      )}

      <FormErrorBanner message={state.status === "error" ? state.message : undefined} />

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
                  <TextField
                    name="scheduledDate"
                    label={t.scheduledDate}
                    type="date"
                    required
                    defaultValue={appointment?.scheduled_date}
                    error={errors.scheduledDate}
                  />
                  <TextField
                    name="scheduledTime"
                    label={t.scheduledTime}
                    type="time"
                    defaultValue={appointment?.scheduled_time}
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
      />

      <FormFooter
        saveLabel={common.save}
        savingLabel={common.saving}
        cancelHref={cancelHref}
        cancelLabel={common.cancel}
        /* Without columns the form is the one folded into an appointment's
           page (Përpuno takimin), where a floating bar lay over its cards. */
        floating={columns}
      />
    </form>
  );
}
