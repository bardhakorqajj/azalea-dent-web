import Link from "next/link";

import {
  appointmentStatusLabel,
  appointmentStatusTone,
  formatDate,
  formatTime,
} from "@/admin/format";
import type { AdminDictionary } from "@/admin/dictionaries/sq";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { IconCalendar, IconPatients, IconTreatments } from "@/components/admin/Icons";
import { Badge, Card, CardHeader, EmptyState } from "@/components/admin/Ui";
import type { Locale } from "@/i18n/config";
import type { AppointmentWithNames } from "@/lib/db/repos/appointments";
import type { PatientTreatmentWithName } from "@/lib/db/repos/patients";
import { text } from "@/lib/db/types";

import { deletePatientTreatmentAction } from "./actions";
import { TimelineFilter } from "./TimelineFilter";

/**
 * A patient's history as one timeline: their appointments and the treatments
 * recorded for them, newest first, grouped by year, with what is still to
 * come at the top. Replaces the two separate tables, which made the reader
 * line dates up by eye.
 */

type Entry =
  | { kind: "appointment"; date: string; time: string | null; row: AppointmentWithNames }
  | { kind: "treatment"; date: string; time: null; row: PatientTreatmentWithName }
  | { kind: "created"; date: string; time: null; row: { id: string } };

const UPCOMING_STATUSES = new Set(["pending", "confirmed"]);

export function PatientTimeline({
  patientId,
  createdOn,
  appointments,
  treatments,
  today,
  csrf,
  dict,
  locale,
}: {
  patientId: string;
  /** `YYYY-MM-DD` the record was made. */
  createdOn: string;
  appointments: AppointmentWithNames[];
  treatments: PatientTreatmentWithName[];
  today: string;
  csrf: string;
  dict: AdminDictionary;
  locale: Locale;
}) {
  const t = dict.patients;

  const entries: Entry[] = [
    ...appointments.map((row) => ({
      kind: "appointment" as const,
      date: row.scheduled_date,
      time: row.scheduled_time,
      row,
    })),
    ...treatments.map((row) => ({
      kind: "treatment" as const,
      date: row.performed_on,
      time: null,
      row,
    })),
  ];
  const timeline: Entry[] = [
    ...entries,
    /* When the record was made, in its place by date: a history entered
       afterwards (an older visit, say) sits below it. */
    { kind: "created" as const, date: createdOn, time: null, row: { id: "created" } },
  ].sort((a, b) =>
    a.date !== b.date ? (a.date < b.date ? 1 : -1) : (a.time ?? "") < (b.time ?? "") ? 1 : -1,
  );

  /* Still to come: planned visits from today on, soonest first. */
  const upcoming = timeline
    .filter(
      (entry) =>
        entry.kind === "appointment" &&
        entry.date >= today &&
        UPCOMING_STATUSES.has(entry.row.status),
    )
    .reverse();
  const upcomingIds = new Set(upcoming.map((entry) => entry.row.id));

  const groups = new Map<string, Entry[]>();
  for (const entry of timeline) {
    if (upcomingIds.has(entry.row.id)) continue;
    const year = entry.date.slice(0, 4);
    groups.set(year, [...(groups.get(year) ?? []), entry]);
  }

  const appointmentDates = new Map(appointments.map((row) => [row.id, row.scheduled_date]));

  const renderEntry = (entry: Entry) =>
    entry.kind === "created" ? (
      <TimelineItem key="created" kind="created" icon={<IconPatients className="h-3.5 w-3.5" />} tone="muted">
        <p className="text-[0.8125rem] text-fg-muted">
          <span className="tnum">{formatDate(entry.date, locale)}</span> · {t.recordCreated}
        </p>
      </TimelineItem>
    ) : entry.kind === "appointment" ? (
      <AppointmentEntry key={entry.row.id} row={entry.row} dict={dict} locale={locale} />
    ) : (
      <TreatmentEntry
        key={entry.row.id}
        row={entry.row}
        visitDate={entry.row.appointment_id ? appointmentDates.get(entry.row.appointment_id) : undefined}
        patientId={patientId}
        csrf={csrf}
        dict={dict}
        locale={locale}
      />
    );

  return (
    <Card>
      <CardHeader title={t.timeline} hint={t.timelineHint} />
      {entries.length === 0 ? (
        <EmptyState title={t.noHistory} />
      ) : (
        <TimelineFilter
          labels={{
            all: t.timelineAll,
            appointment: t.appointmentsCount,
            treatment: t.treatmentsCount,
          }}
        >
          <div className="space-y-5 px-4 pt-4 pb-5 sm:px-5">
            {upcoming.length > 0 && (
              <section data-group>
                <GroupTitle>{t.upcoming}</GroupTitle>
                <ol>{upcoming.map(renderEntry)}</ol>
              </section>
            )}
            {[...groups].map(([year, list]) => (
              <section key={year} data-group>
                <GroupTitle>{year}</GroupTitle>
                <ol>{list.map(renderEntry)}</ol>
              </section>
            ))}
          </div>
        </TimelineFilter>
      )}
    </Card>
  );
}

function GroupTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-2 font-sans text-[0.6875rem] font-semibold tracking-[0.08em] text-fg-subtle uppercase">
      {children}
    </h3>
  );
}

/** One row of the timeline: a dot on the line, and what happened. */
function TimelineItem({
  kind,
  icon,
  tone,
  children,
}: {
  kind: "appointment" | "treatment" | "created";
  icon: React.ReactNode;
  tone: "accent" | "positive" | "muted";
  children: React.ReactNode;
}) {
  const dot =
    tone === "accent"
      ? "bg-accent/15 text-accent-fg"
      : tone === "positive"
        ? "bg-positive/12 text-positive"
        : "bg-fg/[0.06] text-fg-subtle";
  return (
    <li data-kind={kind} className="group/entry relative flex gap-3 pb-3 last:pb-0">
      {/* The line joining one entry to the next. */}
      <span
        aria-hidden="true"
        className="absolute top-7 bottom-0 left-[0.8125rem] w-px bg-line group-last/entry:hidden"
      />
      <span
        className={`relative z-10 mt-0.5 flex h-[1.625rem] w-[1.625rem] shrink-0 items-center justify-center rounded-full ${dot}`}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  );
}

function AppointmentEntry({
  row,
  dict,
  locale,
}: {
  row: AppointmentWithNames;
  dict: AdminDictionary;
  locale: Locale;
}) {
  const service = row.service_title ? text(row.service_title, locale) : row.service_label;
  return (
    <TimelineItem kind="appointment" icon={<IconCalendar className="h-3.5 w-3.5" />} tone="accent">
      <Link
        href={`/appointments/${row.id}`}
        className="-mx-2 -my-1 block rounded-md px-2 py-1 transition-colors hover:bg-fg/[0.04]"
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="tnum text-[0.8125rem] font-medium text-fg">
            {formatDate(row.scheduled_date, locale)}
            {row.scheduled_time && (
              <span className="ml-1.5 text-fg-muted">{formatTime(row.scheduled_time)}</span>
            )}
          </span>
          <Badge tone={appointmentStatusTone(row.status)}>
            {appointmentStatusLabel(row.status, dict)}
          </Badge>
        </div>
        <p className="mt-0.5 text-[0.875rem] text-fg">
          {service || <span className="text-fg-muted">{dict.appointments.serviceOther}</span>}
          {row.team_member_name && (
            <span className="text-fg-muted"> · {row.team_member_name}</span>
          )}
        </p>
        {row.notes && (
          <p className="mt-0.5 line-clamp-2 text-[0.8125rem] text-fg-muted">“{row.notes}”</p>
        )}
      </Link>
    </TimelineItem>
  );
}

function TreatmentEntry({
  row,
  visitDate,
  patientId,
  csrf,
  dict,
  locale,
}: {
  row: PatientTreatmentWithName;
  visitDate: string | undefined;
  patientId: string;
  csrf: string;
  dict: AdminDictionary;
  locale: Locale;
}) {
  const catalogue = row.treatment_title ? text(row.treatment_title, locale) : null;
  return (
    <TimelineItem kind="treatment" icon={<IconTreatments className="h-3.5 w-3.5" />} tone="positive">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="tnum text-[0.8125rem] font-medium text-fg">
              {formatDate(row.performed_on, locale)}
            </span>
            {row.cost_text && (
              <span className="tnum text-[0.8125rem] text-fg-muted">· {row.cost_text}</span>
            )}
          </div>
          <p className="mt-0.5 text-[0.875rem] font-medium text-fg">
            {row.label}
            {catalogue && catalogue !== row.label && (
              <span className="font-normal text-fg-muted"> · {catalogue}</span>
            )}
          </p>
          {row.notes && <p className="mt-0.5 text-[0.8125rem] text-fg-muted">{row.notes}</p>}
          {row.appointment_id && visitDate && (
            <Link
              href={`/appointments/${row.appointment_id}`}
              className="mt-0.5 inline-block text-[0.75rem] text-fg-subtle hover:text-fg hover:underline"
            >
              {dict.patients.fromVisit.replace("{date}", formatDate(visitDate, locale))}
            </Link>
          )}
        </div>
        <form action={deletePatientTreatmentAction} className="shrink-0">
          <input type="hidden" name="csrf" value={csrf} />
          <input type="hidden" name="id" value={row.id} />
          <input type="hidden" name="patientId" value={patientId} />
          <ConfirmSubmit
            label={dict.common.delete}
            title={dict.common.delete}
            confirmLabel={dict.common.delete}
            cancelLabel={dict.common.cancel}
            tone="quiet"
          />
        </form>
      </div>
    </TimelineItem>
  );
}
