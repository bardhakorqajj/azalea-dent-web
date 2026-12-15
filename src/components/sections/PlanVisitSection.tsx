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
                  <div className="rounded-lg shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]">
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
            {/* On a phone each treatment is one compact row in a single list;
                from 640px they become cards in a grid. */}
            <ul className="mt-8 grid overflow-hidden rounded-sm border border-ink-900/10 bg-bone-50 sm:grid-cols-2 sm:gap-px sm:bg-ink-900/10 lg:grid-cols-4 dark:border-bone-100/10 dark:bg-ink-950 sm:dark:bg-bone-100/10">
              {visitRows.map((row) => (
                <li
                  key={row.id}
                  className="flex flex-col border-b border-ink-900/8 px-4 py-3.5 last:border-b-0 sm:flex sm:flex-col sm:border-b-0 sm:bg-bone-50 sm:p-6 dark:border-bone-100/10 sm:dark:bg-ink-950"
                >
                  <div className="min-w-0 sm:flex-1">
                    <Link
                      href={path(locale, row.href)}
                      className="font-display text-[1.05rem] leading-snug text-ink-900 underline-offset-4 hover:underline sm:text-[1.15rem] dark:text-bone-50"
                    >
                      {row.label[locale]}
                    </Link>
                    <p className="mt-1 text-[0.88rem] leading-snug text-ink-600 sm:mt-2 sm:text-[0.92rem] dark:text-bone-300">
                      {row.visits[locale]}
                    </p>
                  </div>
                  <p
                    className={cn(
                      "mt-2 flex items-center gap-2 text-[0.8rem] leading-tight font-medium sm:mt-4",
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
            <h2 className="mt-12 font-display text-[1.6rem] text-ink-900 sm:mt-14 dark:text-bone-50">
              {copy.stepsTitle}
            </h2>
            {/* A numbered timeline down the left on a phone; a row of four,
                each under a gold rule, on a wide screen. */}
            <ol className="mt-6 sm:mt-7 sm:grid sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-10">
              {copy.steps.map((step, index) => (
                <li
                  key={step.title}
                  className="relative grid grid-cols-[2.25rem_1fr] gap-x-4 pb-6 last:pb-0 sm:block sm:border-t-2 sm:border-gold-500 sm:pt-5 sm:pb-0 sm:dark:border-gold-400"
                >
                  {index < copy.steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-9 bottom-0 left-[1.125rem] w-px bg-gold-500/40 sm:hidden"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-500 font-display text-[0.95rem] text-gold-700 tabular-nums sm:h-auto sm:w-auto sm:justify-start sm:rounded-none sm:border-0 sm:text-[1.6rem] sm:leading-none dark:border-gold-400 dark:text-gold-400"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="pt-1.5 sm:pt-0">
                    <h3 className="text-[1.05rem] text-ink-900 sm:mt-3 dark:text-bone-50">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[0.93rem] leading-relaxed text-ink-600 sm:mt-1.5 dark:text-bone-300">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
