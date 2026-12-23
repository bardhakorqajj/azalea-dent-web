import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  appointmentSourceLabel,
  appointmentStatusLabel,
  appointmentStatusTone,
  clinicTodayIso,
  formatDateLong,
  formatDateTime,
  formatTime,
  relativeDayLabel,
  timeSlotLabel,
} from "@/admin/format";
import type { AdminDictionary } from "@/admin/get-dictionary";
import { getAdminContext } from "@/admin/locale";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import {
  IconCalendar,
  IconCheck,
  IconChevronRight,
  IconClose,
  IconEdit,
  IconExternal,
  IconPlus,
  IconPatients,
  IconServices,
  IconTeam,
  IconTrash,
} from "@/components/admin/Icons";
import { Toast } from "@/components/admin/Toast";
import {
  Badge,
  Breadcrumbs,
  Card,
  CardBody,
  CardHeader,
  buttonClass,
} from "@/components/admin/Ui";
import { Mail, Phone, WhatsApp } from "@/components/ui/Icons";
import { telHref } from "@/content/clinic";
import { readCsrfToken } from "@/lib/admin/session";
import { CLINIC_TIME_ZONE } from "@/lib/hours";
import { confirmationForAppointment, confirmationTarget } from "@/lib/appointment-confirmation";
import { availableChannels, patientE164 } from "@/lib/confirmation";
import {
  getAppointment,
  getAppointmentConfirmation,
  getAppointmentReferral,
} from "@/lib/db/repos/appointments";
import { getDictionary } from "@/i18n/get-dictionary";
import { isReferral } from "@/lib/referral";
import { serviceOptions } from "@/lib/db/repos/services";
import { getPatient, patientMatches } from "@/lib/db/repos/patients";
import { teamOptions } from "@/lib/db/repos/team";
import { asUuid } from "@/lib/db/sql";
import { text, type AppointmentStatus } from "@/lib/db/types";
import { cn } from "@/lib/utils";

import {
  createPatientFromAppointmentAction,
  linkAppointmentPatientAction,
  deleteAppointmentAction,
  updateAppointmentAction,
} from "../actions";
import { AppointmentForm } from "../AppointmentForm";
import { channelList, ConfirmationCard } from "../ConfirmationCard";
import { StatusAction, type StatusActionKind } from "../StatusAction";
import { nextStatusActions, statusActionWords } from "../status-actions";

export const metadata: Metadata = { title: "Takimi" };

/** The Confirm button's form, which the confirmation message box posts with. */
const CONFIRM_FORM_ID = "confirm-appointment-form";

/**
 * One appointment, laid out around the question "what do I do with this?".
 *
 * From the top:
 *  1. Who and when — the patient, the day in words ("Tomorrow"), the time,
 *     and one-tap call / WhatsApp / email.
 *  2. The next step — where the appointment is (requested → confirmed →
 *     completed) and the buttons for what comes next, chosen by its status.
 *     All alike in shape, each in the colour of the status it leads to, and
 *     each asks in a dialog before it changes anything (`StatusAction`).
 *  3. What the patient wrote, and the confirmation message.
 *  4. The full edit form, folded away until it is wanted. It is a native
 *     `<details>`, so it opens without JavaScript; a failed save keeps it
 *     open with the errors in place, and a good one reloads the page with
 *     the summary above showing the new values.
 *
 * The rarer facts — source, when it was made, internal notes — and the
 * patient record and Delete sit in the narrow column beside it.
 */
export default async function AppointmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: raw } = await params;
  const id = asUuid(raw);
  if (!id) notFound();

  const { dict, locale } = await getAdminContext();
  const t = dict.appointments;

  const [appointment, services, team, csrfToken, confirmationRecord, referral] =
    await Promise.all([
      getAppointment(id),
      serviceOptions(),
      teamOptions(),
      readCsrfToken(),
      getAppointmentConfirmation(id),
      getAppointmentReferral(id),
    ]);
  /* The answer labels are the website's own, in the dashboard's language. */
  const referralLabel = isReferral(referral)
    ? getDictionary(locale).appointment.form.referralOptions[referral]
    : null;

  if (!appointment) notFound();

  /* The record it is filed under, or the ones it may belong to. */
  const [linkedPatient, matches] = appointment.patient_id
    ? [await getPatient(appointment.patient_id), []]
    : [
        null,
        await patientMatches({
          name: appointment.patient_name,
          phone: appointment.phone,
          email: appointment.email,
        }),
      ];

  const confirmation = await confirmationForAppointment(appointment);
  const autoChannels = availableChannels(process.env, {
    email: appointment.email,
    phone: appointment.phone,
  });
  const patientNumber = patientE164(appointment.phone);
  const whatsappBase = patientNumber ? `https://wa.me/${patientNumber.slice(1)}` : null;
  const autoNames = [
    ...(autoChannels.email ? (["email"] as const) : []),
    ...(autoChannels.sms ? (["sms"] as const) : []),
  ];

  const csrf = csrfToken ?? "";
  const serviceName = appointment.service_title
    ? text(appointment.service_title, locale)
    : appointment.service_label;

  const phoneLink = appointment.phone ? telHref(appointment.phone) : null;
  const emailLink = appointment.email
    ? `mailto:${appointment.email}?subject=${encodeURIComponent(
        `Azalea Dent — ${t.title}`,
      )}`
    : null;

  const today = clinicTodayIso();
  const relative = relativeDayLabel(appointment.scheduled_date, today, t);

  const timeText = appointment.scheduled_time
    ? formatTime(appointment.scheduled_time)
    : timeSlotLabel(appointment.time_slot, dict) || t.noTime;

  const initials = appointment.patient_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  /* What confirming will do for the patient, shown under the row of
     buttons. The checkbox joins the Confirm form through its `form`
     attribute, so it can sit here without widening that button. */
  const confirmNote =
    autoNames.length > 0 ? (
      <label className="flex items-start gap-2 text-[0.8125rem] leading-snug text-fg-muted">
        <input
          type="checkbox"
          name="notify"
          form={CONFIRM_FORM_ID}
          defaultChecked
          className="mt-0.5 h-4 w-4 shrink-0 accent-solid dark:accent-accent"
        />
        {t.confirmation.notifyOnConfirm.replace(
          "{channels}",
          channelList([...autoNames], t.confirmation),
        )}
      </label>
    ) : patientNumber ? (
      <p className="text-[0.8125rem] leading-snug text-fg-muted">
        {t.confirmation.noAutoChannel}
      </p>
    ) : null;

  /* Who and when, named in every status dialog so a change cannot land on
     the wrong appointment unnoticed. */
  const subject = `${appointment.patient_name} · ${formatDateLong(appointment.scheduled_date, locale)}, ${timeText}`;
  const sd = t.statusDialog;
  const words = (kind: StatusActionKind) => statusActionWords(kind, dict);

  /* Each status change the appointment can take from here: one button, one
     dialog. Confirm is rendered at most once, because the message box below
     posts with it through CONFIRM_FORM_ID, and its dialog carries the
     "tell the patient" choice. */
  const statusAction = (kind: StatusActionKind) => {
    const text = words(kind);
    return (
      <StatusAction
        key={kind}
        appointmentId={appointment.id}
        csrf={csrf}
        kind={kind}
        label={text.label}
        formId={kind === "confirmed" ? CONFIRM_FORM_ID : undefined}
        dialog={{
          title: text.title,
          subject,
          body: text.body,
          note: sd.changeLater,
          confirmLabel: text.yes,
          cancelLabel: dict.common.back,
        }}
      >
        {kind === "confirmed" ? confirmNote : undefined}
      </StatusAction>
    );
  };

  const nextActions = nextStatusActions(appointment.status);

  return (
    <>
      {/* Delete sits at the top right, on the breadcrumb line, as on the other
          pages: out of the way of the everyday buttons, easy to find. */}
      <div className="flex items-start justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: dict.nav.breadcrumbHome, href: "/" },
            { label: t.title, href: "/appointments" },
            { label: appointment.patient_name },
          ]}
        />
        <form action={deleteAppointmentAction} className="-mt-1 mb-1.5 shrink-0">
          <input type="hidden" name="csrf" value={csrf} />
          <input type="hidden" name="id" value={appointment.id} />
          <ConfirmSubmit
            label={dict.common.delete}
            title={t.deleteConfirm}
            body={t.deleteConfirmBody}
            confirmLabel={dict.common.delete}
            cancelLabel={dict.common.cancel}
            icon={<IconTrash className="h-4 w-4" />}
          />
        </form>
      </div>

      <Toast
        closeLabel={dict.common.close}
        messages={{
          saved: t.savedNotice,
          error: dict.errors.body,
          confirmation_sent: t.confirmation.sentNotice,
          confirmation_partial: t.confirmation.partialNotice,
          confirmation_failed: t.confirmation.failedNotice,
          confirmation_none: t.confirmation.noneNotice,
          confirmation_unrecorded: t.confirmation.unrecordedNotice,
        }}
      />

      {/* --- 1. Who and when ------------------------------------------- */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-stretch lg:justify-between">
          <div className="flex min-w-0 gap-4">
            <span
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent/14 font-display text-[1.375rem] text-accent-fg ring-1 ring-accent/25 ring-inset"
            >
              {initials || "?"}
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <h1 className="font-display text-[1.75rem] leading-tight text-fg sm:text-[2rem]">
                  {appointment.patient_name}
                </h1>
                <Badge tone={appointmentStatusTone(appointment.status)}>
                  {appointmentStatusLabel(appointment.status, dict)}
                </Badge>
              </div>

              <ul className="mt-3 flex flex-wrap gap-2">
                <Chip icon={<IconServices className="h-4 w-4" />}>
                  {serviceName ?? t.serviceOther}
                </Chip>
                <Chip icon={<IconTeam className="h-4 w-4" />}>
                  {appointment.team_member_name ?? t.anyTeamMember}
                </Chip>
                {appointment.duration_minutes && (
                  <Chip icon={<IconCalendar className="h-4 w-4" />}>
                    {t.minutesShort.replace("{n}", String(appointment.duration_minutes))}
                  </Chip>
                )}
              </ul>

              {(phoneLink || whatsappBase || emailLink) && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {phoneLink && (
                    <a href={phoneLink} className={buttonClass("secondary", "sm")}>
                      <Phone className="h-4 w-4" />
                      {/* The number itself, on a phone too: it is what the
                          clinic reads back or copies. */}
                      <span className="tnum">{appointment.phone}</span>
                    </a>
                  )}
                  {whatsappBase && (
                    <a
                      href={whatsappBase}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClass("secondary", "sm")}
                    >
                      <WhatsApp className="h-4 w-4" />
                      {t.whatsapp}
                    </a>
                  )}
                  {emailLink && (
                    <a
                      href={emailLink}
                      title={appointment.email ?? undefined}
                      aria-label={`${t.sendEmail}: ${appointment.email}`}
                      className={buttonClass("secondary", "sm", "max-w-full")}
                    >
                      <Mail className="h-4 w-4 shrink-0" />
                      <span className="truncate">{appointment.email}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* The when, large, because it is what everyone asks first. */}
          <div className="flex shrink-0 flex-col justify-center rounded-2xl bg-surface-muted px-5 py-4 ring-1 ring-line ring-inset lg:min-w-[17rem] lg:text-right">
            {relative && (
              <p className="text-[0.75rem] font-semibold tracking-[0.12em] text-accent-fg uppercase">
                {relative}
              </p>
            )}
            <p className="tnum mt-1 font-display text-[2.5rem] leading-none text-fg">
              {timeText}
            </p>
            <p className="mt-2 text-[0.9375rem] text-fg-muted first-letter:uppercase">
              {formatDateLong(appointment.scheduled_date, locale)}
            </p>
          </div>
        </div>
      </Card>

      {/* --- 2. The next step ------------------------------------------ */}
      <section
        aria-labelledby="next-step-title"
        className={cn(
          "admin-card mt-5 overflow-hidden",
          appointment.status === "pending" && "border-warning/35",
        )}
      >
        <Progress status={appointment.status} createdAt={appointment.created_at} dict={dict} />

        <div
          className={cn(
            "admin-divide flex flex-col gap-4 border-t px-5 py-5 sm:px-6 md:flex-row md:items-start md:justify-between",
            appointment.status === "pending" && "bg-warning/[0.05]",
          )}
        >
          <div className="min-w-0 md:max-w-md">
            <h2
              id="next-step-title"
              className="font-sans text-[1.0625rem] font-semibold tracking-normal text-fg"
            >
              {appointment.status === "pending"
                ? t.nextPendingTitle
                : appointment.status === "confirmed"
                  ? t.nextConfirmedTitle
                  : appointment.status === "completed"
                    ? t.nextCompletedTitle
                    : appointment.status === "cancelled"
                      ? t.nextCancelledTitle
                      : t.nextNoShowTitle}
            </h2>
            <p className="mt-1 text-[0.875rem] leading-relaxed text-fg-muted">
              {appointment.status === "pending"
                ? t.nextPendingHint
                : appointment.status === "confirmed"
                  ? t.nextConfirmedHint
                  : t.nextClosedHint}
            </p>
          </div>

          <div className="flex flex-col gap-3 md:shrink-0 md:items-end md:text-right">
            {/* Keyed on the status, so after a change every button and its
                dialog starts afresh rather than one staying open. */}
            <div
              key={appointment.status}
              className="flex flex-wrap items-center gap-1.5 md:flex-nowrap md:justify-end"
            >
              {nextActions.map(statusAction)}
            </div>
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* --- 3 and 4. What was said, and editing --------------------- */}
        <div className="space-y-5 lg:col-span-2">
          {appointment.notes && (
            <Card>
              <CardHeader title={t.patientNotes} />
              <CardBody>
                <blockquote className="border-l-[3px] border-accent/60 pl-4 text-[0.9375rem] leading-relaxed whitespace-pre-line text-fg">
                  {appointment.notes}
                </blockquote>
              </CardBody>
            </Card>
          )}

          <ConfirmationCard
            appointmentId={appointment.id}
            confirmed={appointment.status === "confirmed"}
            csrf={csrf}
            message={confirmation}
            record={confirmationRecord}
            target={confirmationTarget(appointment)}
            auto={autoChannels}
            whatsappBase={whatsappBase}
            confirmFormId={autoNames.length > 0 ? CONFIRM_FORM_ID : undefined}
            hasPhone={Boolean(appointment.phone?.trim())}
            hasEmail={Boolean(appointment.email?.trim())}
            dict={dict}
            locale={locale}
          />

          {/* Keyed on the row's last change, so after any update — a status
              button, a save — React builds the form afresh from the new
              values. Without it the fields keep what they showed when the
              page first loaded (a field's `defaultValue` is read only once),
              and saving, say, a note right after confirming would post the
              old "pending" from the status field and undo the confirmation.
              The new key also closes the section after a good save. */}
          <details key={appointment.updated_at.toISOString()} className="admin-card group">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-[0.875rem] px-5 py-4 transition-colors hover:bg-fg/[0.03] [&::-webkit-details-marker]:hidden">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/12 text-accent-fg">
                <IconEdit className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.9375rem] font-semibold text-fg">
                  {t.editTitle}
                </span>
                <span className="block text-[0.8125rem] text-fg-muted">{t.editHint}</span>
              </span>
              <IconChevronRight className="h-4 w-4 shrink-0 text-fg-subtle transition-transform group-open:rotate-90" />
            </summary>

            <div className="admin-divide border-t px-5 py-5">
              <AppointmentForm
                action={updateAppointmentAction}
                csrfToken={csrf}
                appointment={appointment}
                cancelHref={`/appointments/${appointment.id}`}
                labels={{ appointments: t, common: dict.common }}
                serviceOptions={services.map((service) => ({
                  value: service.id,
                  label: text(service.title, locale),
                }))}
                teamOptions={team.map((member) => ({
                  value: member.id,
                  label: member.name,
                }))}
              />
            </div>
          </details>
        </div>

        {/* --- The side column ----------------------------------------- */}
        <div className="space-y-5">
          <Card>
            <CardHeader title={t.moreDetails} />
            <dl className="admin-divide divide-y text-[0.875rem]">
              <DetailRow label={t.source}>
                {appointmentSourceLabel(appointment.source, dict)}
              </DetailRow>
              {referralLabel && <DetailRow label={t.referral}>{referralLabel}</DetailRow>}
              <DetailRow label={t.created}>
                {formatDateTime(appointment.created_at, locale)}
              </DetailRow>
              {appointment.email && (
                <DetailRow label={dict.common.email}>
                  <span className="break-all">{appointment.email}</span>
                </DetailRow>
              )}
            </dl>
            {appointment.internal_notes && (
              <div className="admin-divide border-t px-5 py-4">
                <p className="text-[0.75rem] font-medium text-fg-subtle">{t.internalNotes}</p>
                <p className="mt-1.5 text-[0.875rem] leading-relaxed whitespace-pre-line text-fg">
                  {appointment.internal_notes}
                </p>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader
              title={t.linkedPatient}
              icon={<IconPatients className="h-4 w-4" />}
            />
            <CardBody>
              {linkedPatient ? (
                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-fg">{linkedPatient.full_name}</p>
                    {(linkedPatient.phone || linkedPatient.email) && (
                      <p className="tnum mt-0.5 text-[0.8125rem] text-fg-muted">
                        {linkedPatient.phone ?? linkedPatient.email}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/patients/${linkedPatient.id}`}
                      className={buttonClass("secondary", "sm", "flex-1")}
                    >
                      <IconExternal className="h-4 w-4" />
                      {t.openPatient}
                    </Link>
                    <form action={linkAppointmentPatientAction}>
                      <input type="hidden" name="csrf" value={csrf} />
                      <input type="hidden" name="id" value={appointment.id} />
                      <ConfirmSubmit
                        label={t.unlinkPatient}
                        title={t.unlinkPatientTitle}
                        body={t.unlinkPatientBody}
                        confirmLabel={t.unlinkPatient}
                        cancelLabel={dict.common.cancel}
                        tone="quiet"
                      />
                    </form>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-[0.875rem] text-fg-muted">
                    {matches.length > 0 ? t.possibleMatches : t.noLinkedPatientHint}
                  </p>
                  {matches.length > 0 && (
                    <ul className="admin-divide divide-y rounded-lg border border-line">
                      {matches.map((match) => (
                        <li key={match.id} className="flex items-start gap-3 px-3 py-2.5">
                          <div className="min-w-0 flex-1">
                            <Link
                              href={`/patients/${match.id}`}
                              className="font-medium text-fg hover:underline"
                            >
                              {match.full_name}
                            </Link>
                            {(match.phone || match.email) && (
                              <p className="tnum truncate text-[0.75rem] text-fg-muted">
                                {match.phone ?? match.email}
                              </p>
                            )}
                            <div className="mt-1 flex flex-wrap gap-1">
                              {match.samePhone && <Badge tone="positive">{t.matchPhone}</Badge>}
                              {match.sameEmail && <Badge tone="positive">{t.matchEmail}</Badge>}
                              {match.sameName && <Badge tone="info">{t.matchName}</Badge>}
                              {match.is_archived && <Badge>{dict.patients.archived}</Badge>}
                            </div>
                          </div>
                          <form action={linkAppointmentPatientAction} className="shrink-0">
                            <input type="hidden" name="csrf" value={csrf} />
                            <input type="hidden" name="id" value={appointment.id} />
                            <input type="hidden" name="patientId" value={match.id} />
                            <button type="submit" className={buttonClass("secondary", "sm")}>
                              {t.linkToPatient}
                            </button>
                          </form>
                        </li>
                      ))}
                    </ul>
                  )}
                  <form action={createPatientFromAppointmentAction}>
                    <input type="hidden" name="csrf" value={csrf} />
                    <input type="hidden" name="id" value={appointment.id} />
                    <button
                      type="submit"
                      className={buttonClass(matches.length > 0 ? "quiet" : "secondary", "sm", "w-full")}
                    >
                      <IconPlus className="h-4 w-4" />
                      {matches.length > 0 ? t.createNewPatient : t.createPatientFromRequest}
                    </button>
                  </form>
                </div>
              )}
            </CardBody>
          </Card>

        </div>
      </div>
    </>
  );
}

// === Pieces ================================================================

function Chip({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full bg-fg/[0.05] px-3 py-1 text-[0.8125rem] text-fg ring-1 ring-line ring-inset">
      <span className="text-fg-subtle">{icon}</span>
      {children}
    </li>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-5 py-3">
      <dt className="shrink-0 text-fg-muted">{label}</dt>
      <dd className="min-w-0 text-right text-fg">{children}</dd>
    </div>
  );
}

/**
 * Requested → Confirmed → Completed, with where this appointment stands. A
 * cancelled or missed visit ends the line in its own colour instead of
 * "Completed", so the path it took still reads at a glance.
 */
function Progress({
  status,
  createdAt,
  dict,
}: {
  status: AppointmentStatus;
  createdAt: Date;
  dict: AdminDictionary;
}) {
  const t = dict.appointments;
  const ended = status === "cancelled" || status === "no_show";
  const reached = status === "pending" ? 0 : status === "confirmed" ? 1 : 2;

  const steps = [
    {
      label: t.stepRequested,
      hint: new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "2-digit",
        timeZone: CLINIC_TIME_ZONE,
      }).format(createdAt),
    },
    { label: t.statusConfirmed },
    {
      label: ended ? appointmentStatusLabel(status, dict) : t.statusCompleted,
    },
  ];

  return (
    <ol
      aria-label={t.progress}
      className="flex items-center justify-between gap-2 px-5 py-4 sm:justify-start sm:px-6"
    >
      {steps.map((step, index) => {
        const done = index < reached || (index === reached && status === "completed");
        const current = index === reached && !done;
        const failed = ended && index === 2;
        const last = index === steps.length - 1;

        return (
          <li
            key={step.label}
            aria-current={current || failed ? "step" : undefined}
            className={cn("flex items-center gap-2", !last && "sm:flex-1")}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.75rem] font-semibold",
                failed
                  ? "bg-danger/12 text-danger ring-1 ring-danger/30"
                  : done
                    ? "bg-positive text-white dark:text-ink-950"
                    : current
                      ? "bg-accent text-ink-950 ring-4 ring-accent/20"
                      : "bg-fg/[0.06] text-fg-subtle ring-1 ring-line",
              )}
            >
              {failed ? (
                <IconClose className="h-3.5 w-3.5" />
              ) : done ? (
                <IconCheck className="h-3.5 w-3.5" />
              ) : (
                index + 1
              )}
            </span>
            <span className="min-w-0">
              <span
                className={cn(
                  "block text-[0.75rem] font-medium whitespace-nowrap sm:text-[0.8125rem]",
                  failed ? "text-danger" : done || current ? "text-fg" : "text-fg-subtle",
                )}
              >
                {step.label}
              </span>
              {step.hint && (
                <span className="tnum block text-[0.6875rem] text-fg-subtle">{step.hint}</span>
              )}
            </span>
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  /* On a phone the three steps fill the row on their own. */
                  "mx-1 hidden h-px min-w-4 flex-1 sm:block",
                  index < reached ? "bg-positive/60" : "bg-line-strong",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

