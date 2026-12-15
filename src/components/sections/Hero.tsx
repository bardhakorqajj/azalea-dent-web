import Image from "next/image";

import { AzaleaMark } from "@/components/ui/AzaleaMark";
import { ButtonLink } from "@/components/ui/Button";
import { Clock, MapPin, Phone } from "@/components/ui/Icons";
import { clinic, formatAddress, primaryPhone, telHref } from "@/content/clinic";
import { photos } from "@/content/images";
import { formatDayRange, formatHours } from "@/lib/hours";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

/**
 * Editorial split hero: the proposition is set as type on the bone surface and
 * the clinic's own treatment room runs full-bleed down the right edge. Keeping
 * the two apart means no text ever sits on a photograph, which holds contrast
 * at every screen size.
 */
export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const photo = photos.operatoryOak;
  const openRule = clinic.hours.find((rule) => rule.opens);
  const address = formatAddress();
  const phone = primaryPhone();
  const tel = telHref(phone);

  return (
    <section className="relative bg-bone-50 pt-20 lg:pt-24 dark:bg-ink-950">
      <div className="mx-auto grid w-full max-w-[100rem] items-stretch lg:grid-cols-12">
        <div className="order-2 flex flex-col justify-center px-6 py-14 sm:px-8 sm:py-20 lg:order-1 lg:col-span-6 lg:py-32 lg:pr-16 lg:pl-12 xl:col-span-6">
          <p className="eyebrow flex items-center gap-3 text-gold-700 dark:text-gold-400">
            <AzaleaMark
              className="h-6 w-6 shrink-0 text-gold-500 dark:text-gold-400"
              weight={3.6}
            />
            {dict.hero.eyebrow}
          </p>

          <h1 className="mt-7 max-w-xl text-[2.4rem] leading-[1.07] text-ink-900 sm:text-[3.1rem] lg:text-[3rem] xl:text-[3.9rem] dark:text-bone-50">
            {dict.hero.title}
          </h1>

          <p className="mt-7 max-w-lg text-[1.0625rem] leading-relaxed text-ink-600 dark:text-bone-300">
            {dict.hero.lead}
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href={path(locale, "/appointment")} withArrow>
              {dict.actions.bookAppointment}
            </ButtonLink>
            <ButtonLink href={path(locale, "/services")} variant="secondary">
              {dict.actions.seeTreatments}
            </ButtonLink>
          </div>

          {/* The three things most visitors came for, one tap away: when the
              clinic is open, where it is, and the number to call. */}
          <dl className="mt-10 grid gap-x-8 gap-y-4 border-t border-ink-900/10 pt-7 sm:grid-cols-3 dark:border-bone-100/12">
            {openRule && (
              <div className="flex gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-700 dark:text-gold-400" />
                <div>
                  <dt className="text-[0.82rem] text-ink-500 dark:text-bone-300">
                    {formatDayRange(openRule.days, locale)}
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink-900 tabular-nums dark:text-bone-50">
                    {formatHours(openRule, dict.visit.closed)}
                  </dd>
                </div>
              </div>
            )}
            {address && (
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-700 dark:text-gold-400" />
                <div>
                  <dt className="text-[0.82rem] text-ink-500 dark:text-bone-300">
                    {dict.visit.addressTitle}
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink-900 dark:text-bone-50">
                    {clinic.mapsUrl ? (
                      <a
                        href={clinic.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-4 hover:underline"
                      >
                        {address}
                      </a>
                    ) : (
                      address
                    )}
                  </dd>
                </div>
              </div>
            )}
            {phone && tel && (
              <div className="flex gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold-700 dark:text-gold-400" />
                <div>
                  <dt className="text-[0.82rem] text-ink-500 dark:text-bone-300">
                    {dict.message.phone}
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink-900 tabular-nums dark:text-bone-50">
                    <a href={tel} className="underline-offset-4 hover:underline">
                      {phone}
                    </a>
                  </dd>
                </div>
              </div>
            )}
          </dl>
        </div>

        <div className="relative order-1 lg:order-2 lg:col-span-6 xl:col-span-6">
          <div className="relative h-[58vw] max-h-[34rem] min-h-[20rem] w-full sm:h-[50vw] lg:h-full lg:max-h-none">
            <Image
              src={photo.src}
              alt={photo.alt[locale]}
              placeholder="blur"
              priority
              fetchPriority="high"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-full w-full object-cover"
              style={{ objectPosition: photo.focus }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-950/70 to-transparent"
            />
            <p className="absolute bottom-5 left-5 text-[0.65rem] tracking-[0.18em] text-bone-50 uppercase lg:bottom-8 lg:left-8">
              {dict.hero.imageCaption}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
