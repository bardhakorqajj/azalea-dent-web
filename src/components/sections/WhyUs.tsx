import Image from "next/image";

import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkflowTabs } from "@/components/sections/WorkflowTabs";
import { photos } from "@/content/images";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

/**
 * Full-bleed split panel like the hero and the intro, with the photograph on
 * the opposite side so the page alternates rather than stacking three
 * identical layouts.
 */
export function WhyUs({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const photo = photos.operatoryDaylight;

  return (
    <section
      data-surface="dark"
      className="surface-grain bg-ink-950 text-bone-100"
    >
      <div className="grid lg:grid-cols-2">
        <div className="relative h-[62vw] max-h-[34rem] min-h-[18rem] w-full lg:order-2 lg:h-full lg:max-h-none lg:min-h-[34rem]">
          <Image
            src={photo.src}
            alt={photo.alt[locale]}
            placeholder="blur"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-full w-full object-cover"
            style={{ objectPosition: photo.focus }}
          />
        </div>

        <div className="flex items-center px-6 py-12 sm:px-10 lg:order-1 lg:px-16 lg:py-16 xl:px-24">
          <div className="w-full">
            <Reveal>
              <SectionHeading
                eyebrow={dict.why.eyebrow}
                title={dict.why.title}
                tone="dark"
              />
            </Reveal>

            <Reveal delay={80}>
              <div className="mt-10">
                <WorkflowTabs items={dict.why.items} />
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
