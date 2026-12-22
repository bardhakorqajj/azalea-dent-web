import type { Metadata } from "next";

import { getAdminContext } from "@/admin/locale";
import { Breadcrumbs, PageHeader } from "@/components/admin/Ui";
import { readCsrfToken } from "@/lib/admin/session";
import { serviceOptions } from "@/lib/db/repos/services";
import { teamOptions } from "@/lib/db/repos/team";
import { text } from "@/lib/db/types";

import { createAppointmentAction } from "../actions";
import { AppointmentForm } from "../AppointmentForm";

export const metadata: Metadata = { title: "Takim i ri" };

export default async function NewAppointmentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { dict, locale } = await getAdminContext();
  /* Set by a click on a free time in the week calendar. */
  const params = await searchParams;
  const date = typeof params.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : undefined;
  const time = typeof params.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(params.time) ? params.time : undefined;

  const [services, team, csrfToken] = await Promise.all([
    serviceOptions(),
    teamOptions(),
    readCsrfToken(),
  ]);

  return (
    <>
      <Breadcrumbs
        items={[
          { label: dict.nav.breadcrumbHome, href: "/" },
          { label: dict.appointments.title, href: "/appointments" },
          { label: dict.appointments.createTitle },
        ]}
      />

      <PageHeader title={dict.appointments.createTitle} />

      <div className="mt-5">
        <AppointmentForm
          columns
          action={createAppointmentAction}
          csrfToken={csrfToken ?? ""}
          cancelHref="/appointments"
          defaults={{ date, time }}
          labels={{ appointments: dict.appointments, common: dict.common }}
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
    </>
  );
}
