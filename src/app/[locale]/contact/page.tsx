import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AskAssistantLink } from "@/components/assistant/AskAssistantLink";
import { AppointmentForm } from "@/components/forms/AppointmentForm";
import { MessageForm } from "@/components/forms/MessageForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { ClinicDetails } from "@/components/sections/ClinicDetails";
import { PlanVisitSection } from "@/components/sections/PlanVisitSection";
import { Container } from "@/components/ui/Container";
import { ArrowRight, Calendar, ChevronDown, WhatsApp } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { Section } from "@/components/ui/Section";
import { defaultLocale, isLocale, path, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { getPublicDictionary } from "@/lib/public/dictionary";
import { publicServices } from "@/lib/public/services";
import { absoluteUrl } from "@/lib/site";
import {
  CONTACT_FORM_ANCHOR,
  PLAN_VISIT_ANCHOR,
  planVisitCopy,
} from "@/content/plan-visit";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : defaultLocale;
  const dict = getDictionary(locale);

  return pageMetadata({
    locale,
    page: "/contact",
    title: dict.meta.contactTitle,
    description: dict.meta.contactDescription,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [dict, services] = await Promise.all([
    getPublicDictionary(locale),
    publicServices(),
  ]);

  /* Same list the booking page offers; see the note there. */
  const serviceOptions = services.map((service) => ({
    slug: service.slug,
    label: service.title[locale],
  }));

  const plan = planVisitCopy[locale];
  /* Two ways in, side by side under the title: booking for someone already
     in Prishtina, the visit planner for someone coming from abroad. */
  const choices = [
    {
      href: `#${CONTACT_FORM_ANCHOR}`,
      title: plan.choice.localTitle,
      body: plan.choice.localBody,
      Icon: Calendar,
      dark: false,
    },
    {
      href: `#${PLAN_VISIT_ANCHOR}`,
      title: plan.choice.abroadTitle,
      body: plan.choice.abroadBody,
      Icon: WhatsApp,
      dark: true,
    },
  ];

  return (
    <>
      <PageHeader
        locale={locale}
        dict={dict}
        eyebrow={dict.contact.eyebrow}
        title={dict.contact.title}
        lead={dict.contact.lead}
        breadcrumbs={[
          { href: path(locale, "/contact"), label: dict.nav.contact },
        ]}
      />

      <Section surface="bone" spacing="none" className="pt-2 pb-4 sm:pt-4">
        <Container>
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {choices.map(({ href, title, body, Icon, dark }) => (
              <li key={href}>
                <a
                  href={href}
                  className={
                    dark
                      ? "group flex h-full items-center gap-4 rounded-sm bg-ink-950 px-4 py-4 sm:gap-5 text-bone-100 transition-colors hover:bg-ink-900 sm:p-6 dark:bg-ink-800 dark:hover:bg-ink-700"
                      : "group flex h-full items-center gap-4 rounded-sm border border-ink-900/15 bg-bone-100 px-4 py-4 sm:gap-5 text-ink-900 transition-colors hover:border-ink-900/40 sm:p-6 dark:border-bone-100/15 dark:bg-ink-900 dark:text-bone-50 dark:hover:border-bone-100/40"
                  }
                >
                  <span
                    className={
                      dark
                        ? "flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 text-gold-400"
                        : "flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full border border-gold-500/50 text-gold-700 dark:text-gold-400"
                    }
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-display text-[1.1rem] leading-snug sm:text-[1.2rem]">
                      {title}
                    </span>
                    <span
                      className={
                        dark
                          ? "mt-0.5 block text-[0.88rem] leading-snug sm:mt-1 sm:text-[0.92rem] text-bone-200/75"
                          : "mt-0.5 block text-[0.88rem] leading-snug sm:mt-1 sm:text-[0.92rem] text-ink-600 dark:text-bone-300"
                      }
                    >
                      {body}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 rotate-90 opacity-60 transition-transform group-hover:translate-y-0.5" />
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section id={CONTACT_FORM_ANCHOR} surface="bone" className="scroll-mt-20">
        <Container>
          {/* The form and the clinic card share the first row. The
              quick-question box sits in its own row under the form; on phones
              it stays between the form and the card. */}
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-16 lg:gap-y-12">
            <div className="lg:col-span-7 lg:row-start-1">
              <h2 className="font-display text-[1.6rem] text-ink-900 dark:text-bone-50">
                {dict.contact.formTitle}
              </h2>
              <p className="mt-3 max-w-xl text-[0.98rem] leading-relaxed text-ink-600 dark:text-bone-300">
                {dict.appointment.lead}
              </p>
              <div className="mt-9">
                <AppointmentForm
                  locale={locale}
                  dict={dict}
                  options={serviceOptions}
                />
              </div>
            </div>

            {/* For a visitor who has a question rather than a date in mind.
                It goes to the clinic's dashboard inbox, where the booking
                form's requests do not. Folded into one line until opened,
                so the booking form stays the page's main form. */}
            <details className="group rounded-lg border border-ink-900/10 bg-bone-100/60 open:bg-transparent dark:border-bone-100/12 dark:bg-ink-900/40 dark:open:bg-transparent lg:col-span-7 lg:row-start-2 lg:self-start">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="block font-display text-[1.2rem] text-ink-900 dark:text-bone-50">
                    {dict.message.title}
                  </span>
                  <span className="mt-1 block text-[0.92rem] leading-relaxed text-ink-600 dark:text-bone-300">
                    {dict.message.lead}
                  </span>
                  {/* Only while the chat assistant is switched on. */}
                  {process.env.ANTHROPIC_API_KEY && (
                    <span className="mt-1 block text-[0.92rem] leading-relaxed text-ink-600 dark:text-bone-300">
                      {dict.message.askAssistant.before}
                      <AskAssistantLink>{dict.message.askAssistant.link}</AskAssistantLink>
                      {dict.message.askAssistant.after}
                    </span>
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink-900/15 text-ink-700 transition-transform duration-300 group-open:rotate-180 dark:border-bone-100/20 dark:text-bone-200"
                >
                  <ChevronDown className="h-4 w-4" />
                </span>
              </summary>
              <div className="border-t border-ink-900/10 px-5 pt-6 pb-6 sm:px-6 dark:border-bone-100/12">
                <MessageForm locale={locale} dict={dict} />
              </div>
            </details>

            <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
              <ClinicDetails locale={locale} dict={dict} />
            </div>
          </div>
        </Container>
      </Section>

      <PlanVisitSection locale={locale} dict={dict} />

      <JsonLd
        data={pageSchema({
          locale,
          url: absoluteUrl(path(locale, "/contact")),
          name: dict.meta.contactTitle,
          description: dict.meta.contactDescription,
          breadcrumbs: [
            { name: dict.nav.contact, url: absoluteUrl(path(locale, "/contact")) },
          ],
        })}
      />
    </>
  );
}
