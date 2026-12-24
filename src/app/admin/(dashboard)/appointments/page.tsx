import type { Metadata } from "next";
import Link from "next/link";

import {
  appointmentSourceLabel,
  appointmentStatusLabel,
  appointmentStatusTone,
  clinicTodayIso,
  formatDateLong,
  formatDateShort,
  formatTime,
  formatWeekRange,
  monthBounds,
  timeSlotLabel,
} from "@/admin/format";
import { getAdminContext } from "@/admin/locale";
import { FilterBar } from "@/components/admin/FilterBar";
import { addDays, isIsoDate, weekStart } from "@/components/admin/calendar";
import { ListLink } from "@/components/admin/ListNavigation";
import { IconCalendar, IconChevronLeft, IconChevronRight, IconPlus } from "@/components/admin/Icons";
import { Pagination } from "@/components/admin/Pagination";
import {
  ActionLink,
  Badge,
  Card,
  Dash,
  EmptyState,
  PageHeader,
  TableWrap,
  buttonClass,
} from "@/components/admin/Ui";
import { Toast } from "@/components/admin/Toast";
import {
  appointmentsBetween,
  listAppointments,
  type AppointmentFilters,
} from "@/lib/db/repos/appointments";
import { serviceOptions } from "@/lib/db/repos/services";
import { readSettings } from "@/lib/db/repos/settings";
import { readCsrfToken } from "@/lib/admin/session";
import { hoursByDay, WEEKDAYS } from "@/lib/settings/registry";
import { availableChannels, patientE164 } from "@/lib/confirmation";
import { Phone, WhatsApp } from "@/components/ui/Icons";
import { telHref } from "@/content/clinic";
import type { AdminDictionary } from "@/admin/get-dictionary";
import type { Locale } from "@/i18n/config";
import type { AppointmentWithNames } from "@/lib/db/repos/appointments";
import { databaseReady } from "@/lib/db/status";
import { APPOINTMENT_STATUSES, manyOf, paramValues, text } from "@/lib/db/types";
import { asUuid, pageNumber } from "@/lib/db/sql";

import { AppointmentCalendar } from "./AppointmentCalendar";
import { channelList } from "./ConfirmationCard";
import { StatusAction } from "./StatusAction";
import { nextStatusActions, statusActionWords } from "./status-actions";
import { WeekCalendar } from "./WeekCalendar";

export const metadata: Metadata = { title: "Takimet" };

/**
 * The appointment list, and the calendar view of the same rows.
 *
 * Filters live in the query string rather than in component state: a filtered
 * view then has its own address that can be bookmarked and shared, the browser
 * Back button behaves, and none of it needs JavaScript.
 */
export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const { dict, locale } = await getAdminContext();

  if (!(await databaseReady())) {
    return (
      <>
        <PageHeader title={dict.appointments.title} />
        <Card className="mt-5">
          <EmptyState
            title={dict.errors.databaseMissing}
            hint={dict.errors.databaseMissingBody}
          />
        </Card>
      </>
    );
  }

  const view = params.view === "calendar" ? "calendar" : "list";
  const services = await serviceOptions();

  const header = (
    <PageHeader
      title={dict.appointments.title}
      description={dict.appointments.subtitle}
      actions={
        <>
          <div className="admin-card flex overflow-hidden p-0.5">
            <ViewTab
              href="/appointments"
              active={view === "list"}
              label={dict.appointments.listView}
            />
            <ViewTab
              href="/appointments?view=calendar"
              active={view === "calendar"}
              label={dict.appointments.calendarView}
            />
          </div>
          <ActionLink href="/appointments/new" tone="primary">
            <IconPlus className="h-4 w-4" />
            {dict.appointments.create}
          </ActionLink>
        </>
      }
    />
  );

  const toast = (
    <Toast
      closeLabel={dict.common.close}
      messages={{
        saved: dict.appointments.savedNotice,
        deleted: dict.appointments.deletedNotice,
        error: dict.errors.body,
        /* After confirming from a row, what reached the patient. */
        confirmation_sent: dict.appointments.confirmation.sentNotice,
        confirmation_partial: dict.appointments.confirmation.partialNotice,
        confirmation_failed: dict.appointments.confirmation.failedNotice,
        confirmation_none: dict.appointments.confirmation.noneNotice,
        confirmation_unrecorded: dict.appointments.confirmation.unrecordedNotice,
      }}
    />
  );

  /* The calendar opens on the week; an old month link (year and month, no
     mode) still opens that month. */
  const calendarMode =
    params.mode === "month" || (!params.mode && (params.year || params.month)) ? "month" : "week";

  const modeSwitch = (
    <div className="admin-card flex overflow-hidden p-0.5">
      <ViewTab
        href="/appointments?view=calendar&mode=week"
        active={calendarMode === "week"}
        label={dict.appointments.weekView}
      />
      <ViewTab
        href="/appointments?view=calendar&mode=month"
        active={calendarMode === "month"}
        label={dict.appointments.monthView}
      />
    </div>
  );

  if (view === "calendar" && calendarMode === "week") {
    const today = clinicTodayIso();
    const monday = weekStart(isIsoDate(params.date) ? params.date : today);
    const sunday = addDays(monday, 6);
    const [rows, settings, csrfToken] = await Promise.all([
      appointmentsBetween(monday, sunday),
      readSettings(),
      readCsrfToken(),
    ]);
    const hours = hoursByDay(settings.hours);
    const weekHref = (date: string) => `/appointments?view=calendar&mode=week&date=${date}`;

    return (
      <>
        {header}
        {toast}
        <Card className="mt-5">
          <div className="admin-divide flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
            <h2 className="font-display text-[1.125rem] text-fg">
              {formatWeekRange(monday, sunday, locale)}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {modeSwitch}
              <ListLink
                href={weekHref(addDays(monday, -7))}
                aria-label={dict.appointments.previousWeek}
                className={buttonClass("secondary", "sm")}
              >
                <IconChevronLeft className="h-4 w-4" />
              </ListLink>
              <ListLink href={weekHref(today)} className={buttonClass("quiet", "sm")}>
                {dict.common.thisWeek}
              </ListLink>
              <ListLink
                href={weekHref(addDays(monday, 7))}
                aria-label={dict.appointments.nextWeek}
                className={buttonClass("secondary", "sm")}
              >
                <IconChevronRight className="h-4 w-4" />
              </ListLink>
            </div>
          </div>
          <WeekCalendar
            today={today}
            csrfToken={csrfToken ?? ""}
            errorLabel={dict.errors.body}
            labels={{ appointments: dict.appointments, common: dict.common }}
            days={WEEKDAYS.map((weekday, index) => {
              const date = addDays(monday, index);
              const day = hours[weekday];
              return {
                date,
                label: `${dict.common.weekdayNames[index]} ${Number(date.slice(8))}`,
                hours: day.opens && day.closes ? { opens: day.opens, closes: day.closes } : null,
              };
            })}
            entries={rows.map((row) => ({
              id: row.id,
              date: row.scheduled_date,
              time: row.scheduled_time,
              durationMinutes: row.duration_minutes ?? row.service_duration_minutes,
              patientName: row.patient_name,
              detail: row.service_title ? text(row.service_title, locale) : row.service_label,
              status: row.status,
              statusLabel: appointmentStatusLabel(row.status, dict),
            }))}
          />
        </Card>
      </>
    );
  }

  if (view === "calendar") {
    /* One month at a time, one query. The month comes from the query string so
       paging through the calendar is a normal navigation. */
    const now = new Date();
    const year = Number(params.year) || now.getFullYear();
    const month = Number(params.month) || now.getMonth() + 1;
    const safeMonth = Math.min(12, Math.max(1, month));
    const { from, to } = monthBounds(year, safeMonth);
    const rows = await appointmentsBetween(from, to);

    return (
      <>
        {header}
        {toast}
        <div className="mt-5">
          <AppointmentCalendar
            switcher={modeSwitch}
            year={year}
            month={safeMonth}
            locale={locale}
            labels={{
              appointments: dict.appointments,
              common: dict.common,
            }}
            days={rows.map((row) => ({
              id: row.id,
              date: row.scheduled_date,
              time: row.scheduled_time,
              patientName: row.patient_name,
              status: row.status,
              statusLabel: appointmentStatusLabel(row.status, dict),
            }))}
          />
        </div>
      </>
    );
  }

  /* Status and service can each hold several values (`?status=pending,confirmed`). */
  const statuses = manyOf(APPOINTMENT_STATUSES, params.status);
  const serviceIds = paramValues(params.service).filter((id) => asUuid(id) !== null);

  const filters: AppointmentFilters = {
    search: params.q,
    status: statuses,
    from: params.from,
    to: params.to,
    serviceId: serviceIds,
    page: pageNumber(params.page),
    order: "date_desc",
  };

  const [page, listCsrf] = await Promise.all([listAppointments(filters), readCsrfToken()]);

  /* This list as filtered, for a quick action to come back to. */
  const backQuery = new URLSearchParams();
  for (const key of ["q", "status", "from", "to", "service", "page"]) {
    const value = params[key];
    if (typeof value === "string" && value !== "") backQuery.set(key, value);
  }
  const back = backQuery.size > 0 ? `/appointments?${backQuery}` : "/appointments";
  const hasFilters = Boolean(
    params.q || statuses.length || params.from || params.to || serviceIds.length,
  );

  return (
    <>
      {header}
      {toast}

      <Card className="mt-5">
        <FilterBar
          action="/appointments"
          search={params.q}
          searchLabel={dict.common.search}
          searchPlaceholder={dict.common.searchPlaceholder}
          clearHref="/appointments"
          clearLabel={dict.common.clearFilters}
          hasFilters={hasFilters}
          panel={{
            label: dict.common.filters,
            applyLabel: dict.common.apply,
            cancelLabel: dict.common.cancel,
            allLabel: dict.common.all,
            selectedLabel: dict.common.selectedCount,
          }}
          dateRange={{
            label: dict.common.dateRange,
            from: params.from,
            to: params.to,
            today: clinicTodayIso(),
            locale: locale === "sq" ? "sq-AL" : "en-GB",
            labels: {
              placeholder: dict.common.pickDates,
              pickEnd: dict.common.pickEndDate,
              today: dict.common.today,
              thisWeek: dict.common.thisWeek,
              thisMonth: dict.common.thisMonth,
              previous: dict.appointments.previousMonth,
              next: dict.appointments.nextMonth,
              clear: dict.common.clearFilters,
            },
          }}
          selects={[
            {
              name: "status",
              label: dict.common.status,
              values: statuses,
              options: [
                { value: "pending", label: dict.appointments.statusPending },
                { value: "confirmed", label: dict.appointments.statusConfirmed },
                { value: "completed", label: dict.appointments.statusCompleted },
                { value: "cancelled", label: dict.appointments.statusCancelled },
                { value: "no_show", label: dict.appointments.statusNoShow },
              ],
            },
            {
              name: "service",
              label: dict.appointments.service,
              values: serviceIds,
              options: [
                ...services.map((service) => ({
                  value: service.id,
                  label: text(service.title, locale),
                })),
              ],
            },
          ]}
        />

        {page.rows.length === 0 ? (
          <EmptyState
            title={hasFilters ? dict.appointments.emptyFiltered : dict.appointments.empty}
            hint={hasFilters ? undefined : dict.appointments.emptyHint}
            icon={<IconCalendar />}
            action={
              hasFilters ? (
                <ActionLink href="/appointments" tone="secondary" size="sm">
                  {dict.common.clearFilters}
                </ActionLink>
              ) : (
                <ActionLink href="/appointments/new" tone="primary" size="sm">
                  {dict.appointments.create}
                </ActionLink>
              )
            }
          />
        ) : (
          <>
            <TableWrap>
              <thead>
                <tr>
                  <th scope="col">{dict.common.date}</th>
                  <th scope="col">{dict.appointments.patient}</th>
                  <th scope="col" className="hidden md:table-cell">
                    {dict.appointments.service}
                  </th>
                  <th scope="col" className="hidden lg:table-cell">
                    {dict.appointments.teamMember}
                  </th>
                  <th scope="col" className="hidden sm:table-cell">
                    {dict.appointments.source}
                  </th>
                  <th scope="col">{dict.common.status}</th>
                  <th scope="col" className="text-right">
                    {dict.common.actions}
                  </th>
                </tr>
              </thead>
              <tbody>
                {page.rows.map((row) => (
                  <tr key={row.id}>
                    <td className="tnum whitespace-nowrap">
                      <Link
                        href={`/appointments/${row.id}`}
                        className="font-medium hover:underline"
                      >
                        {formatDateShort(row.scheduled_date, locale)}
                      </Link>
                      <span className="mt-0.5 block text-[0.75rem] text-fg-subtle">
                        {row.scheduled_time
                          ? formatTime(row.scheduled_time)
                          : timeSlotLabel(row.time_slot, dict) || dict.appointments.noTime}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/appointments/${row.id}`}
                        className="font-medium hover:underline"
                      >
                        {row.patient_name}
                      </Link>
                      {row.phone && (
                        <span className="mt-0.5 block text-[0.75rem] text-fg-subtle">
                          {row.phone}
                        </span>
                      )}
                    </td>
                    <td className="hidden md:table-cell">
                      {row.service_title ? (
                        text(row.service_title, locale)
                      ) : row.service_label ? (
                        row.service_label
                      ) : (
                        <Dash />
                      )}
                    </td>
                    <td className="hidden lg:table-cell">
                      {row.team_member_name ?? <Dash />}
                    </td>
                    <td className="hidden sm:table-cell">
                      <span className="text-[0.8125rem] text-fg-muted">
                        {appointmentSourceLabel(row.source, dict)}
                      </span>
                    </td>
                    <td>
                      <Badge tone={appointmentStatusTone(row.status)}>
                        {appointmentStatusLabel(row.status, dict)}
                      </Badge>
                    </td>
                    <td>
                      <RowActions
                        row={row}
                        csrf={listCsrf ?? ""}
                        back={back}
                        dict={dict}
                        locale={locale}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>

            <Pagination
              page={page}
              basePath="/appointments"
              params={{
                q: params.q,
                status: statuses.join(",") || undefined,
                from: params.from,
                to: params.to,
                service: serviceIds.join(",") || undefined,
              }}
              labels={{
                previous: dict.common.previous,
                next: dict.common.next,
                page: dict.common.page,
                of: dict.common.of,
                results: dict.common.results,
              }}
            />
          </>
        )}
      </Card>
    </>
  );
}

function ViewTab({
  href,
  active,
  label,
}: {
  href: string;
  active: boolean;
  label: string;
}) {
  return (
    <ListLink
      href={href}
      aria-current={active ? "page" : undefined}
      className={
        "rounded-sm px-3.5 py-1.5 text-[0.8125rem] font-medium transition-colors " +
        (active
          ? "bg-solid text-solid-fg"
          : "text-fg-muted hover:text-fg")
      }
    >
      {label}
    </ListLink>
  );
}

/**
 * The quick actions on a row: call or WhatsApp the patient, and the status
 * changes the appointment can take from here, as on its own page. Each
 * status change still asks first, naming the patient and the time, and
 * comes back to this list as it was filtered.
 */
function RowActions({
  row,
  csrf,
  back,
  dict,
  locale,
}: {
  row: AppointmentWithNames;
  csrf: string;
  back: string;
  dict: AdminDictionary;
  locale: Locale;
}) {
  /* A completed visit needs nothing more from the list; its page still
     lets the status be changed if it was marked by mistake. */
  if (row.status === "completed") return null;

  const t = dict.appointments;
  const phoneLink = row.phone ? telHref(row.phone) : null;
  const number = patientE164(row.phone);
  const whatsapp = number ? `https://wa.me/${number.slice(1)}` : null;

  const time = row.scheduled_time
    ? formatTime(row.scheduled_time)
    : timeSlotLabel(row.time_slot, dict) || t.noTime;
  const subject = `${row.patient_name} · ${formatDateLong(row.scheduled_date, locale)}, ${time}`;

  /* Confirming from here tells the patient too, as on the appointment's
     page, with the default message; the box is ticked and can be unticked. */
  const channels = availableChannels(process.env, { email: row.email, phone: row.phone });
  const channelNames = [
    ...(channels.email ? (["email"] as const) : []),
    ...(channels.sms ? (["sms"] as const) : []),
  ];

  const iconLink =
    "admin-tip flex h-8 w-8 items-center justify-center rounded-md border border-line text-fg-muted transition-colors hover:border-line-strong hover:text-fg";

  return (
    <div className="flex items-center justify-end gap-1.5">
      {phoneLink && (
        <a href={phoneLink} data-tip={`${t.call} ${row.phone ?? ""}`.trim()} aria-label={`${t.call}: ${row.patient_name}`} className={iconLink}>
          <Phone className="h-3.5 w-3.5" />
        </a>
      )}
      {whatsapp && (
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          data-tip={t.whatsapp}
          aria-label={`${t.whatsapp}: ${row.patient_name}`}
          className={iconLink}
        >
          <WhatsApp className="h-3.5 w-3.5" />
        </a>
      )}
      {(phoneLink || whatsapp) && <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-line" />}
      {nextStatusActions(row.status).map((kind) => {
        const words = statusActionWords(kind, dict);
        return (
          <StatusAction
            key={kind}
            compact
            back={back}
            appointmentId={row.id}
            csrf={csrf}
            kind={kind}
            label={words.label}
            dialog={{
              title: words.title,
              subject,
              body: words.body,
              note: t.statusDialog.changeLater,
              confirmLabel: words.yes,
              cancelLabel: dict.common.back,
            }}
          >
            {kind === "confirmed" && channelNames.length > 0 ? (
              <label className="flex items-start gap-2 text-[0.8125rem] leading-snug text-fg-muted">
                <input
                  type="checkbox"
                  name="notify"
                  defaultChecked
                  className="mt-0.5 h-4 w-4 shrink-0 accent-solid dark:accent-accent"
                />
                {t.confirmation.notifyOnConfirm.replace(
                  "{channels}",
                  channelList([...channelNames], t.confirmation),
                )}
              </label>
            ) : undefined}
          </StatusAction>
        );
      })}
    </div>
  );
}
