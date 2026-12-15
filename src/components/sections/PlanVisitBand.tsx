import { AzaleaMark } from "@/components/ui/AzaleaMark";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { WhatsApp } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { whatsappHref } from "@/content/clinic";
import { PLAN_VISIT_TAG, planVisitCopy, planVisitHref } from "@/content/plan-visit";
import type { Locale } from "@/i18n/config";

/**
 * The home page's way into "Planifikoni vizitën", for patients who come home
 * from abroad. Dark, like the other accent bands, so it is noticed between the
 * treatments and the rest of the page. Set as a rounded card on the light
 * surface, so it stays apart from the dark section that follows it.
 */
export function PlanVisitBand({ locale }: { locale: Locale }) {
  const copy = planVisitCopy[locale];
  const whatsapp = whatsappHref(`${copy.message.greeting}\n\n${PLAN_VISIT_TAG}`);

  return (
    <Section surface="bone" spacing="none" className="pb-14 sm:pb-16 lg:pb-20">
      <Container>
        <Reveal>
          <div
            data-surface="dark"
            className="surface-grain flex flex-col gap-8 overflow-hidden rounded-lg bg-ink-950 px-6 py-9 text-bone-100 sm:px-10 sm:py-11 lg:flex-row lg:items-center lg:justify-between lg:gap-16 lg:px-14 dark:bg-ink-900"
          >
            <div className="max-w-2xl">
              <p className="eyebrow flex items-center gap-3 text-gold-400">
                <AzaleaMark className="h-6 w-6 shrink-0 text-gold-400" weight={3.6} />
                {copy.band.eyebrow}
              </p>
              <h2 className="mt-5 text-[1.9rem] leading-[1.12] text-bone-50 sm:text-[2.4rem]">
                {copy.band.title}
              </h2>
              <p className="mt-4 text-[1.0625rem] leading-relaxed text-bone-200/80">
                {copy.band.body}
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <ButtonLink href={planVisitHref(locale)} variant="onDark" withArrow>
                {copy.band.cta}
              </ButtonLink>
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-sm border border-bone-100/30 px-7 py-3.5 text-[0.72rem] font-medium tracking-[0.14em] text-bone-100 uppercase transition-colors duration-300 hover:border-gold-400 hover:text-gold-300"
                >
                  <WhatsApp className="h-4 w-4" />
                  {copy.band.whatsapp}
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
