import { ServiceGrid } from "@/components/sections/ServiceGrid";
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
 * The treatments as a grid of cards under a heading row, with a row of
 * category filters above them: one column on a phone, two on a tablet, four
 * on a wide screen. The grid itself is `ServiceGrid`.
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

        <ServiceGrid
          filterable={!exclude}
          filterLabel={dict.services.filterLabel}
          categories={dict.services.categories}
          items={items.map((service, index) => ({
            slug: service.slug,
            href: `${path(locale, "/services")}/${service.slug}`,
            title: service.title[locale],
            summary: service.summary[locale],
            number: index + 1,
          }))}
        />
      </Container>
    </Section>
  );
}
