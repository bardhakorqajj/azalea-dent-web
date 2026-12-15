import Link from "next/link";

import { VisitPlanner } from "@/components/forms/VisitPlanner";
import { AzaleaMark } from "@/components/ui/AzaleaMark";
import { Container } from "@/components/ui/Container";
import { Clock } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { clinic } from "@/content/clinic";
import {
  CONTACT_FORM_ANCHOR,
  PLAN_VISIT_ANCHOR,
  planVisitCopy,
  visitRows,
  type StayFit,
} from "@/content/plan-visit";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { formatDayRange, formatHours } from "@/lib/hours";
import { cn } from "@/lib/utils";

/* A dot and a tint per answer, readable at a glance down the grid. */
const fitDot: Record<StayFit, string> = {
  yes: "bg-emerald-600 dark:bg-emerald-400",
  startEarly: "bg-gold-500 dark:bg-gold-400",
  twoTrips: "bg-ink-400 dark:bg-bone-300",
};

const fitText: Record<StayFit, string> = {
  yes: "text-emerald-800 dark:text-emerald-300",
  startEarly: "text-gold-700 dark:text-gold-400",
  twoTrips: "text-ink-600 dark:text-bone-300",
};

/**
 * "Planifikoni vizitën", on the contact page: for patients from the diaspora
 * who come home for the summer or the holidays. A dark band with the planner,
 * then a light one with the visits each treatment takes and the steps.
 * Copy and visit counts: `content/plan-visit.ts`.
 */
export function PlanVisitSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const copy = planVisitCopy[locale];
  const whatsapp = clinic.whatsapp?.replace(/\D/g, "") ?? "";

  return (
    <>
      <Section
        id={PLAN_VISIT_ANCHOR}
        surface="ink"
        className="surface-grain scroll-mt-20"
      >
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <Reveal>
                <p className="eyebrow flex items-center gap-3 text-gold-400">
                  <AzaleaMark className="h-6 w-6 shrink-0 text-gold-400" weight={3.6} />
                  {copy.band.eyebrow}
                </p>
                <h2 className="mt-5 text-[2rem] leading-[1.1] text-bone-50 sm:text-[2.6rem]">
                  {copy.band.title}
                </h2>
                <p className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-bone-200/80">
                  {copy.lead}
                </p>

                <h3 className="eyebrow mt-10 text-bone-300/70">{copy.seasonsTitle}</h3>
                <ul className="mt-5 space-y-4">
                  {copy.seasons.map((item) => (
                    <li
                      key={item.slice(0, 24)}
                      className="flex gap-4 text-[0.98rem] leading-relaxed text-bone-100/90"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[0.7rem] h-px w-5 shrink-0 bg-gold-400"
                      />
                      {item}
                    </li>
                  ))}
                </ul>

                {clinic.hours.length > 0 && (
                  <div className="mt-10 flex gap-4 border-t border-bone-100/12 pt-6">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                    <div>
                      <p className="eyebrow text-bone-300/70">{copy.hoursTitle}</p>
                      <dl className="mt-2.5 space-y-1">
                        {clinic.hours.map((rule) => (
                          <div
                            key={rule.days.join("-")}
                            className="flex flex-wrap gap-x-4 text-[0.95rem] text-bone-200/85"
                          >
                            <dt>{formatDayRange(rule.days, locale)}</dt>
                            <dd className="font-medium text-bone-50 tabular-nums">
                              {formatHours(rule, dict.visit.closed)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                )}
              </Reveal>
            </div>

            <div className="lg:col-span-6">
              <Reveal delay={80}>
                {whatsapp && (
                  <div className="shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]">
                    <VisitPlanner
                      locale={locale}
                      dict={dict}
                      whatsappNumber={whatsapp}
                      treatments={visitRows.map((row) => ({
                        id: row.id,
                        label: row.label[locale],
                      }))}
                    />
                  </div>
                )}
                <p className="mt-5 text-[0.92rem] text-bone-300/80">
                  {copy.formAlternative}{" "}
                  <a
                    href={`#${CONTACT_FORM_ANCHOR}`}
                    className="text-bone-50 underline underline-offset-4 hover:text-gold-300"
                  >
                    {copy.formLink}
                  </a>
                </p>
              </Reveal>
            </div>
          </div>
        </Container>
      </Section>

      <Section surface="bone-warm">
        <Container>
          <Reveal>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
              <h2 className="font-display text-[1.75rem] text-ink-900 sm:text-[2.1rem] dark:text-bone-50">
                {copy.visitsTitle}
              </h2>
              <p className="max-w-md text-[0.95rem] leading-relaxed text-ink-600 dark:text-bone-300">
                {copy.visitsLead}
              </p>
            </div>
          </Reveal>

          <Reveal delay={60}>
            <ul className="mt-9 grid gap-px overflow-hidden border border-ink-900/10 bg-ink-900/10 sm:grid-cols-2 lg:grid-cols-4 dark:border-bone-100/10 dark:bg-bone-100/10">
              {visitRows.map((row) => (
                <li
                  key={row.id}
                  className="flex flex-col bg-bone-50 p-5 sm:p-6 dark:bg-ink-950"
                >
                  <Link
                    href={path(locale, row.href)}
                    className="font-display text-[1.15rem] leading-snug text-ink-900 underline-offset-4 hover:underline dark:text-bone-50"
                  >
                    {row.label[locale]}
                  </Link>
                  <p className="mt-2 flex-1 text-[0.92rem] leading-snug text-ink-600 dark:text-bone-300">
                    {row.visits[locale]}
                  </p>
                  <p
                    className={cn(
                      "mt-4 flex items-center gap-2 text-[0.8rem] font-medium",
                      fitText[row.fit],
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn("h-2 w-2 shrink-0 rounded-full", fitDot[row.fit])}
                    />
                    <span className="sr-only">{copy.colStay} </span>
                    {copy.fit[row.fit]}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[0.88rem] leading-relaxed text-ink-500 dark:text-bone-300">
              {copy.visitsNote}
            </p>
          </Reveal>

          <Reveal delay={100}>
            <h2 className="mt-14 font-display text-[1.6rem] text-ink-900 dark:text-bone-50">
              {copy.stepsTitle}
            </h2>
            <ol className="mt-7 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
              {copy.steps.map((step, index) => (
                <li
                  key={step.title}
                  className="border-t-2 border-gold-500 pt-5 dark:border-gold-400"
                >
                  <span
                    aria-hidden="true"
                    className="font-display text-[1.6rem] leading-none text-gold-700 tabular-nums dark:text-gold-400"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-[1.05rem] text-ink-900 dark:text-bone-50">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[0.93rem] leading-relaxed text-ink-600 dark:text-bone-300">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
