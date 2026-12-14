import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { VisitPlanner } from "@/components/forms/VisitPlanner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { clinic } from "@/content/clinic";
import {
  PLAN_VISIT_ROUTE,
  planVisitCopy,
  visitRows,
  type StayFit,
} from "@/content/plan-visit";
import { defaultLocale, isLocale, path, type Locale } from "@/i18n/config";
import { formatDayRange, formatHours } from "@/lib/hours";
import { getPublicDictionary } from "@/lib/public/dictionary";
import { pageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * "Planifikoni vizitën": for patients from the diaspora who come home for the
 * summer or the holidays. Copy and visit counts: `content/plan-visit.ts`.
 * The planner writes a WhatsApp message; the site stores nothing.
 */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : defaultLocale;
  const copy = planVisitCopy[locale];

  return pageMetadata({
    locale,
    page: PLAN_VISIT_ROUTE,
    title: copy.metaTitle,
    description: copy.metaDescription,
  });
}

const fitClasses: Record<StayFit, string> = {
  yes: "border-emerald-700/30 text-emerald-800 dark:border-emerald-400/30 dark:text-emerald-300",
  startEarly: "border-gold-500/50 text-gold-700 dark:border-gold-400/40 dark:text-gold-400",
  twoTrips: "border-ink-900/20 text-ink-600 dark:border-bone-100/20 dark:text-bone-300",
};

export default async function PlanVisitPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getPublicDictionary(locale);
  const copy = planVisitCopy[locale];
  const url = absoluteUrl(path(locale, PLAN_VISIT_ROUTE));
  const whatsapp = clinic.whatsapp?.replace(/\D/g, "") ?? "";

  return (
    <>
      <PageHeader
        locale={locale}
        dict={dict}
        eyebrow={copy.eyebrow}
        title={copy.title}
        lead={copy.lead}
        breadcrumbs={[{ href: path(locale, PLAN_VISIT_ROUTE), label: copy.eyebrow }]}
      />

      <Section surface="bone">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <Reveal>
                <h2 className="font-display text-[1.75rem] text-ink-900 sm:text-[2.1rem] dark:text-bone-50">
                  {copy.seasonsTitle}
                </h2>
                <ul className="mt-7 space-y-3.5">
                  {copy.seasons.map((item) => (
                    <li
                      key={item.slice(0, 24)}
                      className="flex gap-3 text-[1rem] leading-relaxed text-ink-700 dark:text-bone-200"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-px w-4 shrink-0 bg-gold-500 dark:bg-gold-400"
                      />
                      {item}
                    </li>
                  ))}
                </ul>

                {clinic.hours.length > 0 && (
                  <div className="mt-8 border-l-2 border-gold-500 pl-5 dark:border-gold-400">
                    <p className="eyebrow text-ink-500 dark:text-bone-300">{copy.hoursTitle}</p>
                    <dl className="mt-3 space-y-1.5">
                      {clinic.hours.map((rule) => (
                        <div
                          key={rule.days.join("-")}
                          className="flex flex-wrap gap-x-4 text-[0.98rem] text-ink-700 dark:text-bone-200"
                        >
                          <dt>{formatDayRange(rule.days, locale)}</dt>
                          <dd className="font-medium text-ink-900 tabular-nums dark:text-bone-50">
                            {formatHours(rule, dict.visit.closed)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </Reveal>

              <Reveal delay={80}>
                <h2 className="mt-12 font-display text-[1.6rem] text-ink-900 dark:text-bone-50">
                  {copy.visitsTitle}
                </h2>
                <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-ink-600 dark:text-bone-300">
                  {copy.visitsLead}
                </p>

                <div className="mt-7 border-t border-ink-900/12 dark:border-bone-100/12">
                  <div className="hidden grid-cols-[1.1fr_1.4fr_1fr] gap-4 border-b border-ink-900/12 py-3 sm:grid dark:border-bone-100/12">
                    <span className="eyebrow text-ink-500 dark:text-bone-300">{copy.colTreatment}</span>
                    <span className="eyebrow text-ink-500 dark:text-bone-300">{copy.colVisits}</span>
                    <span className="eyebrow text-ink-500 dark:text-bone-300">{copy.colStay}</span>
                  </div>
                  <ul>
                    {visitRows.map((row) => (
                      <li
                        key={row.id}
                        className="grid gap-1.5 border-b border-ink-900/8 py-4 sm:grid-cols-[1.1fr_1.4fr_1fr] sm:items-center sm:gap-4 dark:border-bone-100/10"
                      >
                        <Link
                          href={path(locale, row.href)}
                          className="text-[1rem] text-ink-900 underline-offset-4 hover:underline dark:text-bone-50"
                        >
                          {row.label[locale]}
                        </Link>
                        <span className="text-[0.95rem] leading-snug text-ink-600 dark:text-bone-300">
                          {row.visits[locale]}
                        </span>
                        <span>
                          <span
                            className={cn(
                              "inline-flex rounded-sm border px-2.5 py-1 text-[0.8rem] leading-tight",
                              fitClasses[row.fit],
                            )}
                          >
                            <span className="sr-only">{copy.colStay} </span>
                            {copy.fit[row.fit]}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="mt-4 text-[0.9rem] leading-relaxed text-ink-500 dark:text-bone-300">
                  {copy.visitsNote}
                </p>
              </Reveal>

              <Reveal delay={120}>
                <h2 className="mt-12 font-display text-[1.6rem] text-ink-900 dark:text-bone-50">
                  {copy.stepsTitle}
                </h2>
                <ol className="mt-7 border-t border-ink-900/12 dark:border-bone-100/12">
                  {copy.steps.map((step, index) => (
                    <li
                      key={step.title}
                      className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-ink-900/12 py-5 sm:grid-cols-[3.5rem_1fr] sm:gap-x-6 dark:border-bone-100/12"
                    >
                      <span
                        aria-hidden="true"
                        className="font-display text-[0.9rem] text-gold-700 tabular-nums dark:text-gold-400"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3 className="text-[1.1rem] text-ink-900 dark:text-bone-50">{step.title}</h3>
                        <p className="mt-1.5 max-w-xl text-[0.95rem] leading-relaxed text-ink-600 dark:text-bone-300">
                          {step.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Reveal>
            </div>

            {/* First on a phone, where the planner is the point of the page;
                beside the guide, and sticky, on a wide screen. */}
            <aside className="order-first lg:order-none lg:col-span-5">
              <div className="lg:sticky lg:top-32">
                {whatsapp && (
                  <VisitPlanner
                    locale={locale}
                    dict={dict}
                    whatsappNumber={whatsapp}
                    treatments={visitRows.map((row) => ({
                      id: row.id,
                      label: row.label[locale],
                    }))}
                  />
                )}
                <p className="mt-6 text-[0.95rem] text-ink-600 dark:text-bone-300">
                  {copy.formAlternative}{" "}
                  <Link
                    href={path(locale, "/appointment")}
                    className="text-ink-900 underline underline-offset-4 hover:text-gold-700 dark:text-bone-50 dark:hover:text-gold-400"
                  >
                    {copy.formLink}
                  </Link>
                </p>
              </div>
            </aside>
          </div>
        </Container>
      </Section>

      <JsonLd
        data={pageSchema({
          locale,
          url,
          name: copy.metaTitle,
          description: copy.metaDescription,
          breadcrumbs: [{ name: copy.eyebrow, url }],
        })}
      />
    </>
  );
}
