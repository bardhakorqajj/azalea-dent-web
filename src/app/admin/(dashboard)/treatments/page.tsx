import type { Metadata } from "next";
import Link from "next/link";

import { getAdminContext } from "@/admin/locale";
import { FilterBar } from "@/components/admin/FilterBar";
import { IconExternal, IconPlus, IconTreatments } from "@/components/admin/Icons";
import { Pagination } from "@/components/admin/Pagination";
import { Toast } from "@/components/admin/Toast";
import {
  ActionLink,
  Badge,
  Card,
  CardHeader,
  Dash,
  EmptyState,
  PageHeader,
  TableWrap,
} from "@/components/admin/Ui";
import { formatPrice, priceGroups } from "@/content/prices";
import { path } from "@/i18n/config";
import { serviceOptions } from "@/lib/db/repos/services";
import { listTreatments } from "@/lib/db/repos/treatments";
import { asUuid, pageNumber } from "@/lib/db/sql";
import { databaseReady } from "@/lib/db/status";
import { paramValues, text } from "@/lib/db/types";
import { publicServices } from "@/lib/public/services";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Trajtimet" };

/**
 * The treatments.
 *
 * First what the website shows: each service's page lists its treatments in a
 * price table (`content/prices.ts`), so those are listed here the same way,
 * one table per service, read-only. Below them, any treatments added in the
 * dashboard, which patient histories link to.
 */
export default async function TreatmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const { dict, locale } = await getAdminContext();

  if (!(await databaseReady())) {
    return (
      <>
        <PageHeader title={dict.treatments.title} />
        <Card className="mt-5">
          <EmptyState
            title={dict.errors.databaseMissing}
            hint={dict.errors.databaseMissingBody}
          />
        </Card>
      </>
    );
  }

  const serviceIds = paramValues(params.service).filter((id) => asUuid(id) !== null);

  const [page, services, website] = await Promise.all([
    listTreatments({
      search: params.q,
      serviceId: serviceIds,
      page: pageNumber(params.page),
    }),
    serviceOptions(),
    publicServices(),
  ]);

  const hasFilters = Boolean(params.q || serviceIds.length);

  /* The website's services in their order, each with its price table, matched
     to the dashboard's service by slug so the Shërbimi filter applies. */
  const needle = (params.q ?? "").trim().toLocaleLowerCase();
  const websiteGroups = website
    .map((service) => {
      const group = priceGroups.find((candidate) => candidate.id === service.priceGroupId);
      const id = services.find((option) => option.slug === service.slug)?.id ?? null;
      const items = (group?.items ?? []).filter(
        (item) =>
          needle === "" ||
          Object.values(item.name).some((name) => name.toLocaleLowerCase().includes(needle)),
      );
      return { slug: service.slug, id, title: service.title[locale], items };
    })
    .filter(
      (group) =>
        group.items.length > 0 &&
        (serviceIds.length === 0 || (group.id !== null && serviceIds.includes(group.id))),
    );

  return (
    <>
      <PageHeader
        title={dict.treatments.title}
        description={dict.treatments.subtitle}
        actions={
          <ActionLink href="/treatments/new" tone="primary">
            <IconPlus className="h-4 w-4" />
            {dict.treatments.create}
          </ActionLink>
        }
      />

      <Toast
        closeLabel={dict.common.close}
        messages={{
          saved: dict.treatments.savedNotice,
          deleted: dict.treatments.savedNotice,
          error: dict.errors.body,
        }}
      />

      <Card className="mt-5">
        <FilterBar
          action="/treatments"
          search={params.q}
          searchLabel={dict.common.search}
          searchPlaceholder={dict.common.searchPlaceholder}
          clearHref="/treatments"
          clearLabel={dict.common.clearFilters}
          hasFilters={hasFilters}
          panel={{
            label: dict.common.filters,
            applyLabel: dict.common.apply,
            cancelLabel: dict.common.cancel,
            allLabel: dict.common.all,
            selectedLabel: dict.common.selectedCount,
          }}
          selects={[
            {
              name: "service",
              label: dict.treatments.parentService,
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

        {websiteGroups.length === 0 && page.rows.length === 0 && (
          <EmptyState
            title={hasFilters ? dict.common.noResults : dict.treatments.empty}
            hint={hasFilters ? undefined : dict.treatments.emptyHint}
            icon={<IconTreatments />}
            action={
              hasFilters ? (
                <ActionLink href="/treatments" tone="secondary" size="sm">
                  {dict.common.clearFilters}
                </ActionLink>
              ) : (
                <ActionLink href="/treatments/new" tone="primary" size="sm">
                  {dict.treatments.create}
                </ActionLink>
              )
            }
          />
        )}
      </Card>

      {websiteGroups.map((group) => (
        <Card key={group.slug} className="mt-4">
          <CardHeader
            title={`${group.title} · ${group.items.length}`}
            hint={dict.treatments.onWebsiteHint}
            actions={
              <ActionLink
                href={`${siteUrl()}${path(locale, "/services")}/${group.slug}`}
                tone="quiet"
                size="sm"
                external
              >
                <IconExternal className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">{dict.common.onPublicSite}</span>
              </ActionLink>
            }
          />
          <TableWrap>
            <thead>
              <tr>
                <th scope="col">{dict.treatments.treatment}</th>
                <th scope="col" className="w-28 text-right">
                  {dict.common.price}
                </th>
              </tr>
            </thead>
            <tbody>
              {group.items.map((item) => (
                <tr key={item.name.sq}>
                  <td>{item.name[locale]}</td>
                  <td className="tnum text-right whitespace-nowrap">{formatPrice(item.price)}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      ))}

      {page.rows.length > 0 && (
        <Card className="mt-4">
          <CardHeader title={dict.treatments.addedHere} hint={dict.treatments.addedHereHint} />
            <TableWrap>
              <thead>
                <tr>
                  <th scope="col">{dict.common.title}</th>
                  <th scope="col" className="hidden sm:table-cell">
                    {dict.treatments.parentService}
                  </th>
                  <th scope="col" className="hidden lg:table-cell">
                    {dict.common.price}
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
                    <td>
                      <Link
                        href={`/treatments/${row.id}`}
                        className="font-medium hover:underline"
                      >
                        {text(row.title, locale) || row.slug}
                      </Link>
                      {row.is_featured && (
                        <span className="mt-0.5 block">
                          <Badge tone="gold">{dict.common.featured}</Badge>
                        </span>
                      )}
                    </td>
                    <td className="hidden sm:table-cell">
                      {row.service_title ? (
                        text(row.service_title, locale)
                      ) : (
                        <span className="text-[0.8125rem] text-fg-subtle">
                          {dict.treatments.noParentService}
                        </span>
                      )}
                    </td>
                    <td className="hidden lg:table-cell">
                      {text(row.price_text, locale) || <Dash />}
                    </td>
                    <td>
                      <Badge tone={row.is_active ? "positive" : "neutral"}>
                        {row.is_active ? dict.common.active : dict.common.inactive}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex justify-end">
                        <ActionLink
                          href={`/treatments/${row.id}`}
                          tone="secondary"
                          size="sm"
                        >
                          {dict.common.edit}
                        </ActionLink>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>

            <Pagination
              page={page}
              basePath="/treatments"
              params={{ q: params.q, service: serviceIds.join(",") || undefined }}
              labels={{
                previous: dict.common.previous,
                next: dict.common.next,
                page: dict.common.page,
                of: dict.common.of,
                results: dict.common.results,
              }}
            />
        </Card>
      )}
    </>
  );
}
