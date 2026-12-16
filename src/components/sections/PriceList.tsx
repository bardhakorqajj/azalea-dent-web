import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { PriceBrowser } from "@/components/sections/PriceBrowser";
import {
  formatPrice,
  priceGroupService,
  priceGroups,
  type PriceGroup,
} from "@/content/prices";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

/** One category's treatments and prices, name left and price right. */
export function PriceGroupTable({
  group,
  locale,
}: {
  group: PriceGroup;
  locale: Locale;
}) {
  return (
    <dl>
      {group.items.map((item) => (
        <div
          key={item.name.sq}
          className="flex items-baseline justify-between gap-6 border-b border-ink-900/8 py-3.5 dark:border-bone-100/10"
        >
          <dt className="text-[0.98rem] leading-snug text-ink-700 dark:text-bone-200">
            {item.name[locale]}
          </dt>
          <dd className="shrink-0 text-[0.98rem] font-medium whitespace-nowrap text-ink-900 tabular-nums dark:text-bone-50">
            {formatPrice(item.price)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The clinic's price list, grouped exactly as it is on the printed sheet at
 * reception: collapsible groups with a search box (see `PriceBrowser`).
 */
export function PriceList({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <Section surface="bone" spacing="tight">
      <Container>
        <PriceBrowser
          groups={priceGroups}
          locale={locale}
          labels={dict.prices}
          groupHrefs={Object.fromEntries(
            Object.entries(priceGroupService).map(([id, slug]) => [
              id,
              path(locale, `/services/${slug}`),
            ]),
          )}
        />

        <Reveal>
          <div className="mt-12 border-t border-ink-900/12 pt-8 dark:border-bone-100/12">
            <h2 className="font-display text-[1.5rem] text-ink-900 dark:text-bone-50">
              {dict.prices.ctaTitle}
            </h2>
            <p className="mt-3 max-w-xl text-[0.98rem] leading-relaxed text-ink-600 dark:text-bone-300">
              {dict.prices.ctaBody}
            </p>
            <ButtonLink
              href={path(locale, "/contact")}
              variant="secondary"
              className="mt-7"
            >
              {dict.nav.contact}
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
