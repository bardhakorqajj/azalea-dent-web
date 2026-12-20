import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getAdminContext } from "@/admin/locale";
import { Toast } from "@/components/admin/Toast";
import { Breadcrumbs } from "@/components/admin/Ui";
import { localeNames, path } from "@/i18n/config";
import { readCsrfToken } from "@/lib/admin/session";
import { getTeamMember } from "@/lib/db/repos/team";
import { teamMemberWithShippedTranslations } from "@/lib/public/translations";
import { asUuid } from "@/lib/db/sql";
import { siteUrl } from "@/lib/site";

import { TeamMemberDetails } from "../TeamMemberDetails";

export const metadata: Metadata = { title: "Anëtari" };

/**
 * One team member: the profile as the website shows it, with Ndrysho to
 * edit it in place (`TeamMemberDetails`).
 */
export default async function TeamMemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: raw } = await params;
  const id = asUuid(raw);
  if (!id) notFound();

  const { dict, locale } = await getAdminContext();
  const [member, csrfToken] = await Promise.all([getTeamMember(id), readCsrfToken()]);
  if (!member) notFound();

  return (
    <>
      <Breadcrumbs
        items={[
          { label: dict.nav.breadcrumbHome, href: "/" },
          { label: dict.team.title, href: "/team" },
          { label: member.name },
        ]}
      />

      <Toast
        closeLabel={dict.common.close}
        messages={{ saved: dict.team.savedNotice, error: dict.errors.body }}
      />

      {/* Keyed on the row's last change, so after a save the page opens on
          the profile again rather than staying in the form. */}
      <TeamMemberDetails
        key={member.updated_at.toISOString()}
        member={teamMemberWithShippedTranslations(member)}
        csrf={csrfToken ?? ""}
        /* Members have no page of their own: they appear on About. */
        publicHref={member.is_active ? `${siteUrl()}${path(locale, "/about")}` : null}
        localeLabels={localeNames}
        labels={{ team: dict.team, common: dict.common, gallery: dict.gallery }}
      />
    </>
  );
}
