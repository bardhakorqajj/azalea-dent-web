import { ChevronDown } from "@/components/ui/Icons";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/i18n/get-dictionary";

/**
 * Native `<details>` accordion — keyboard accessible and fully functional
 * without JavaScript.
 *
 * The questions are resolved by the caller: those the clinic has added in the
 * dashboard, and the site's own set until then. The caller needs the same list
 * anyway, to describe it in the page's FAQ structured data.
 */
export function Faq({
  dict,
  items,
}: {
  dict: Dictionary;
  items: { question: string; answer: string }[];
}) {
  return (
    <Section surface="bone-warm">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionHeading
                eyebrow={dict.faq.eyebrow}
                title={dict.faq.title}
              />
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <div className="space-y-3">
              {items.map((item, index) => (
                <Reveal key={item.question} delay={Math.min(index * 50, 200)}>
                  <details className="group rounded-lg border border-ink-900/10 bg-bone-50 px-5 transition-colors open:border-gold-500/50 sm:px-6 dark:border-bone-100/10 dark:bg-ink-950/60 dark:open:border-gold-400/40">
                    <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 [&::-webkit-details-marker]:hidden">
                      <h3 className="text-[1.08rem] leading-snug text-ink-900 sm:text-[1.18rem] dark:text-bone-50">
                        {item.question}
                      </h3>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-900/5 transition-colors group-open:bg-gold-500/15 dark:bg-bone-100/8">
                        <ChevronDown className="h-4 w-4 text-gold-700 transition-transform duration-300 group-open:rotate-180 dark:text-gold-400" />
                      </span>
                    </summary>
                    <p className="max-w-2xl pr-8 pb-6 text-[0.98rem] leading-relaxed text-ink-600 dark:text-bone-300">
                      {item.answer}
                    </p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
