import { HeroPreview } from "@/components/sections/HeroPreview";
import { AzaleaMark } from "@/components/ui/AzaleaMark";
import { ButtonLink } from "@/components/ui/Button";
import { Clock, MapPin, Phone } from "@/components/ui/Icons";
import { clinic, formatAddress, primaryPhone, telHref } from "@/content/clinic";
import { photos } from "@/content/images";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { formatDayRange, formatHours } from "@/lib/hours";

/**
 * Asymmetric split hero: a short proposition and two buttons on the left, and
 * on the right a large preview of the clinic's spaces the visitor can switch
 * between. Below the buttons, the three facts most visitors came for: the
 * hours (one line per rule), the address and the phone.
 */
export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const address = formatAddress();
  const phone = primaryPhone();
  const tel = telHref(phone);

  const spaces = (["operatoryOak", "reception", "facadeNight"] as const).map((key) => ({
    key,
    src: photos[key].src,
    alt: photos[key].alt[locale],
    caption: photos[key].caption[locale],
    focus: photos[key].focus,
  }));

  return (
    <section className="relative overflow-hidden bg-bone-50 pt-24 lg:pt-28 dark:bg-ink-950">
      {/* A soft sand wash behind the photograph, for depth without a line. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-full w-[60%] bg-gradient-to-bl from-bone-100 via-bone-100/40 to-transparent dark:from-ink-900 dark:via-ink-900/30"
      />
      <div className="relative mx-auto grid w-full max-w-[100rem] gap-10 px-6 pt-6 pb-14 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-12 lg:pt-10 lg:pb-20">
        <div className="flex flex-col justify-center lg:col-span-5">
          <p className="eyebrow flex items-center gap-3 text-gold-700 dark:text-gold-400">
            <AzaleaMark className="h-6 w-6 shrink-0 text-gold-500 dark:text-gold-400" weight={3.6} />
            {dict.hero.eyebrow}
          </p>

          <h1 className="mt-6 max-w-xl text-[2.4rem] leading-[1.08] text-ink-900 sm:text-[3rem] xl:text-[3.6rem] dark:text-bone-50">
            {dict.hero.title}
          </h1>

          <p className="mt-6 max-w-md text-[1.0625rem] leading-relaxed text-ink-600 dark:text-bone-300">
            {dict.hero.lead}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href={path(locale, "/appointment")} withArrow>
              {dict.actions.bookAppointment}
            </ButtonLink>
            <ButtonLink href={path(locale, "/services")} variant="secondary">
              {dict.actions.seeTreatments}
            </ButtonLink>
          </div>

          <dl className="mt-10 grid gap-x-8 gap-y-5 border-t border-ink-900/10 pt-7 sm:grid-cols-2 dark:border-bone-100/12">
            {clinic.hours.length > 0 && (
              <div className="flex gap-3 sm:col-span-2">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-700 dark:text-gold-400" />
                <div>
                  <dt className="sr-only">{dict.visit.hoursTitle}</dt>
                  <dd>
                    <ul className="space-y-1 text-[0.95rem] leading-relaxed">
                      {clinic.hours.map((rule) => (
                        <li key={rule.days.join("-")} className="text-ink-600 dark:text-bone-300">
                          {formatDayRange(rule.days, locale)}:{" "}
                          <span className="font-medium text-ink-900 tabular-nums dark:text-bone-50">
                            {formatHours(rule, dict.visit.closed)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </div>
            )}
            {address && (
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-700 dark:text-gold-400" />
                <div>
                  <dt className="text-[0.82rem] text-ink-500 dark:text-bone-300">{dict.visit.addressTitle}</dt>
                  <dd className="mt-0.5 leading-relaxed font-medium text-ink-900 dark:text-bone-50">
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
                  <dt className="text-[0.82rem] text-ink-500 dark:text-bone-300">{dict.message.phone}</dt>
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

        <div className="h-[72vw] max-h-[36rem] min-h-[20rem] lg:col-span-7 lg:h-auto lg:max-h-none lg:min-h-[34rem]">
          <HeroPreview spaces={spaces} label={dict.gallery.title} />
        </div>
      </div>
    </section>
  );
}
