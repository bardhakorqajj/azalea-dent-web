import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { clinicTodayIso, formatDate, formatTime } from "@/admin/format";
import { getAdminContext } from "@/admin/locale";
import { DatePickerField } from "@/components/admin/DatePickerField";
import { SelectField, TextField, TextareaField } from "@/components/admin/Fields";
import { IconPlus } from "@/components/admin/Icons";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Toast } from "@/components/admin/Toast";
import {
  Breadcrumbs,
  Card,
  CardBody,
  CardHeader,
  Dash,
  FieldValue,
  PageHeader,
  buttonClass,
} from "@/components/admin/Ui";
import { readCsrfToken } from "@/lib/admin/session";
import { appointmentsForPatient, unlinkedAppointmentsFor } from "@/lib/db/repos/appointments";
import { getPatient, nameKey, patientTreatments } from "@/lib/db/repos/patients";
import { treatmentOptions } from "@/lib/db/repos/treatments";
import { asUuid } from "@/lib/db/sql";
import { text } from "@/lib/db/types";
import { todayIso } from "@/admin/format";

import {
  addPatientTreatmentAction,
  linkAppointmentsToPatientAction,
  setPatientArchivedAction,
} from "../actions";
import { PatientDetails } from "../PatientDetails";
import { PatientTimeline } from "../PatientTimeline";

export const metadata: Metadata = { title: "Pacienti" };

/**
 * One patient: their details (read first, edited in place on "Ndrysho"),
 * their appointments, and their treatment history.
 *
 * Everything on this page is clinic-internal. There is no "view on site"
 * link because there is no public page for a patient, and there never will
 * be one.
 */
export default async function PatientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: raw } = await params;
  const id = asUuid(raw);
  if (!id) notFound();

  const { dict, locale } = await getAdminContext();

  const [patient, appointments, history, treatments, csrfToken] = await Promise.all([
    getPatient(id),
    appointmentsForPatient(id),
    patientTreatments(id),
    treatmentOptions(),
    readCsrfToken(),
  ]);

  if (!patient) notFound();
  const csrf = csrfToken ?? "";

  /* Earlier bookings with this patient's phone or email, filed under no one. */
  const unlinked = await unlinkedAppointmentsFor({ phone: patient.phone, email: patient.email });

  const today = clinicTodayIso();
  /* The soonest visit still planned, and the latest one that happened: a
     completed appointment or a recorded treatment, whichever is later. */
  const nextVisit =
    appointments
      .filter(
        (row) =>
          row.scheduled_date >= today && (row.status === "pending" || row.status === "confirmed"),
      )
      .at(-1) ?? null;
  const lastVisit =
    [
      ...appointments
        .filter((row) => row.status === "completed" && row.scheduled_date <= today)
        .map((row) => row.scheduled_date),
      ...history.map((row) => row.performed_on),
    ].sort().at(-1) ?? null;
  const noShows = appointments.filter((row) => row.status === "no_show").length;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: dict.nav.breadcrumbHome, href: "/" },
          { label: dict.patients.title, href: "/patients" },
          { label: patient.full_name },
        ]}
      />

      <PageHeader
        title={patient.full_name}
        description={dict.patients.subtitle}
        actions={
          <form action={setPatientArchivedAction}>
            <input type="hidden" name="csrf" value={csrf} />
            <input type="hidden" name="id" value={patient.id} />
            <input
              type="hidden"
              name="archived"
              value={patient.is_archived ? "" : "on"}
            />
            <button type="submit" className={buttonClass("secondary", "md")}>
              {patient.is_archived ? dict.patients.unarchive : dict.patients.archive}
            </button>
          </form>
        }
      />

      <Toast
        closeLabel={dict.common.close}
        messages={{
          saved: dict.patients.savedNotice,
          deleted: dict.patients.savedNotice,
          error: dict.errors.body,
        }}
      />

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0 space-y-5">
          {/* Keyed on the row's last change, so after a save the card opens
              on the details again rather than staying in the form. */}
          <PatientDetails
            key={patient.updated_at.toISOString()}
            patient={patient}
            csrf={csrf}
            dateOfBirth={
              patient.date_of_birth ? formatDate(patient.date_of_birth, locale) : null
            }
            labels={{ patients: dict.patients, common: dict.common }}
          />

          {unlinked.length > 0 && (
            <Card>
              <CardHeader title={dict.patients.unlinkedTitle} hint={dict.patients.unlinkedHint} />
              <form action={linkAppointmentsToPatientAction}>
                <input type="hidden" name="csrf" value={csrf} />
                <input type="hidden" name="patientId" value={patient.id} />
                <ul className="admin-divide divide-y">
                  {unlinked.map((row) => (
                    <li key={row.id}>
                      <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-fg/[0.03] sm:px-5">
                        <input
                          type="checkbox"
                          name="appointmentId"
                          value={row.id}
                          /* Ticked when the name agrees too; another name on
                             the same phone (a family member) is left to choose. */
                          defaultChecked={nameKey(row.patient_name) === nameKey(patient.full_name)}
                          className="h-4 w-4 shrink-0 accent-solid dark:accent-accent"
                        />
                        <span className="tnum shrink-0 text-[0.8125rem] font-medium whitespace-nowrap text-fg">
                          {formatDate(row.scheduled_date, locale)}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[0.875rem]">
                          {row.patient_name}
                          <span className="text-fg-muted">
                            {" · "}
                            {row.service_title
                              ? text(row.service_title, locale)
                              : (row.service_label ?? dict.appointments.serviceOther)}
                          </span>
                        </span>
                        <Link
                          href={`/appointments/${row.id}`}
                          className="shrink-0 text-[0.8125rem] text-fg-muted hover:text-fg hover:underline"
                        >
                          {dict.common.view}
                        </Link>
                      </label>
                    </li>
                  ))}
                </ul>
                <div className="admin-divide flex justify-end border-t px-4 py-3 sm:px-5">
                  <SubmitButton pendingLabel={dict.common.saving} tone="secondary" size="sm">
                    {dict.patients.linkSelected}
                  </SubmitButton>
                </div>
              </form>
            </Card>
          )}

          <PatientTimeline
            patientId={patient.id}
            createdOn={patient.created_at.toISOString().slice(0, 10)}
            appointments={appointments}
            treatments={history}
            today={today}
            csrf={csrf}
            dict={dict}
            locale={locale}
          />
        </div>

        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader title={dict.common.total} />
            <CardBody>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-1">
                <FieldValue label={dict.patients.nextVisit}>
                  {nextVisit ? (
                    <Link href={`/appointments/${nextVisit.id}`} className="tnum hover:underline">
                      {formatDate(nextVisit.scheduled_date, locale)}
                      {nextVisit.scheduled_time && ` · ${formatTime(nextVisit.scheduled_time)}`}
                    </Link>
                  ) : (
                    <Dash />
                  )}
                </FieldValue>
                <FieldValue label={dict.patients.lastVisit}>
                  {lastVisit ? <span className="tnum">{formatDate(lastVisit, locale)}</span> : <Dash />}
                </FieldValue>
                <FieldValue label={dict.patients.appointmentsCount}>
                  <span className="tnum">{appointments.length}</span>
                  {noShows > 0 && (
                    <span className="ml-1.5 text-[0.8125rem] text-fg-muted">
                      ({dict.patients.noShows}: <span className="tnum">{noShows}</span>)
                    </span>
                  )}
                </FieldValue>
                <FieldValue label={dict.patients.treatmentsCount}>
                  <span className="tnum">{history.length}</span>
                </FieldValue>
                <FieldValue label={dict.patients.dateOfBirth}>
                  {patient.date_of_birth ? (
                    formatDate(patient.date_of_birth, locale)
                  ) : (
                    <Dash />
                  )}
                </FieldValue>
                <FieldValue label={dict.common.createdAt}>
                  {formatDate(patient.created_at.toISOString().slice(0, 10), locale)}
                </FieldValue>
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={dict.patients.addTreatment} />
            <CardBody>
              {/* A plain form rather than a modal: it is four fields, and the
                  page it posts back to is the one showing the result. */}
              <form action={addPatientTreatmentAction} className="space-y-3.5">
                <input type="hidden" name="csrf" value={csrf} />
                <input type="hidden" name="patientId" value={patient.id} />

                <TextField
                  name="label"
                  label={dict.patients.treatmentLabel}
                  required
                  maxLength={200}
                />

                <SelectField
                  name="treatmentId"
                  label={`${dict.treatments.title} (${dict.common.optional})`}
                  placeholder={dict.common.none}
                  options={treatments.map((treatment) => ({
                    value: treatment.id,
                    label: text(treatment.title, locale),
                  }))}
                />

                <DatePickerField
                  name="performedOn"
                  label={dict.patients.performedOn}
                  labels={dict.common}
                  required
                  defaultValue={todayIso()}
                />

                <TextField name="costText" label={dict.patients.cost} maxLength={60} />

                <TextareaField
                  name="treatmentNotes"
                  label={dict.common.notes}
                  rows={2}
                />

                <SubmitButton
                  pendingLabel={dict.common.saving}
                  tone="secondary"
                  className="w-full"
                >
                  <IconPlus className="h-4 w-4" />
                  {dict.patients.addTreatment}
                </SubmitButton>
              </form>
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}
