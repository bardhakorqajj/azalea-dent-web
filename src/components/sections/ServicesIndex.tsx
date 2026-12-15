import Link from "next/link";

import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { PublicService } from "@/lib/public/services";

type ServicesIndexProps = {
  locale: Locale;
  dict: Dictionary;
  /**
   * The services to list, resolved by the caller — the database's rows where
   * the clinic has added any, and the shipped list until then. Passed in
   * rather than read here because this is a synchronous component and the
   * resolution needs to await.
   */
  services: PublicService[];
  /** `page` drops the section CTA and uses an h1-level heading elsewhere. */
  variant?: "home" | "page";
  /** Hide one slug — used on a treatment page to list the others. */
  exclude?: string;
  title?: string;
  lead?: string;
  eyebrow?: string;
  /** Shows a link to the price list beneath the heading. */
  pricesHref?: string;
};

/**
 * The treatments as a grid of cards under a heading row: one column on a
 * phone, two on a tablet, four on a wide screen, so all eight fit in two rows
 * on a desktop and every card is one large tap target.
 */
export function ServicesIndex({
  locale,
  dict,
  services,
  variant = "home",
  exclude,
  title,
  lead,
  eyebrow,
  pricesHref,
}: ServicesIndexProps) {
  const items = services.filter((service) => service.slug !== exclude);

  return (
    <Section id="services" surface="bone">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <SectionHeading
              eyebrow={eyebrow ?? dict.services.eyebrow}
              title={title ?? dict.services.title}
              lead={lead ?? dict.services.lead}
              className="max-w-2xl"
            />
            {(variant === "home" || pricesHref) && (
              <div className="flex shrink-0 flex-wrap gap-3">
                {variant === "home" && (
                  <ButtonLink href={path(locale, "/services")} variant="secondary">
                    {dict.actions.allTreatments}
                  </ButtonLink>
                )}
                {pricesHref && (
                  <ButtonLink href={pricesHref} variant="secondary">
                    {dict.actions.viewPrices}
                  </ButtonLink>
                )}
              </div>
            )}
          </div>
        </Reveal>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:mt-12 lg:grid-cols-4">
          {items.map((service, index) => (
            <li key={service.slug} className="flex">
              <Reveal delay={Math.min(index * 40, 200)} className="flex w-full">
                <Link
                  href={`${path(locale, "/services")}/${service.slug}`}
                  className="group flex w-full flex-col rounded-lg border border-ink-900/10 bg-bone-100/70 px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-500/60 hover:bg-bone-100 hover:shadow-[0_18px_40px_-24px_rgba(20,23,26,0.35)] sm:p-6 dark:border-bone-100/10 dark:bg-ink-900/60 dark:hover:border-gold-400/50 dark:hover:bg-ink-900"
                >
                  <span className="hidden items-center justify-between sm:flex">
                    <span
                      aria-hidden="true"
                      className="font-display text-[0.9rem] text-gold-700 tabular-nums dark:text-gold-400"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-ink-900/12 text-ink-500 transition-colors duration-300 group-hover:border-gold-500 group-hover:bg-gold-500 group-hover:text-ink-950 dark:border-bone-100/15 dark:text-bone-300 dark:group-hover:border-gold-400 dark:group-hover:bg-gold-400"
                    >
                      &rarr;
                    </span>
                  </span>
                  {/* On a phone the number row is dropped and a small arrow sits
                      beside the title, so each card stays short. */}
                  <span className="flex items-start justify-between gap-4 sm:mt-4">
                    <span className="font-display text-[1.2rem] leading-snug text-ink-900 sm:text-[1.3rem] dark:text-bone-50">
                      {service.title[locale]}
                    </span>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 text-gold-700 sm:hidden dark:text-gold-400"
                    >
                      &rarr;
                    </span>
                  </span>
                  <span className="mt-1.5 block text-[0.9rem] leading-relaxed sm:mt-2 sm:text-[0.92rem] text-ink-600 dark:text-bone-300">
                    {service.summary[locale]}
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
