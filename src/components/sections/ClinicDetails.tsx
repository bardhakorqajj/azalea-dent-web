import Image from "next/image";

import {
  ContactChannelGrid,
  MessagingLinks,
} from "@/components/layout/ContactChannels";
import { clinic, formatAddress } from "@/content/clinic";
import { photos } from "@/content/images";
import { formatDayRange, formatHours } from "@/lib/hours";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

/**
 * Address, opening hours, contact channels and the map, on whatever is known.
 *
 * From `lg` the card fills the height of its grid cell and the map takes
 * whatever height is left, so on the contact page the card ends level with
 * the booking form's submit button.
 */
export function ClinicDetails({
  locale,
  dict,
  showMap = true,
}: {
  locale: Locale;
  dict: Dictionary;
  showMap?: boolean;
}) {
  const address = formatAddress();
  const hasHours = clinic.hours.length > 0;

  return (
    <div className="lg:flex lg:h-full lg:flex-col">
      <h2 className="font-display text-[1.6rem] text-ink-900 dark:text-bone-50">
        {dict.contact.infoTitle}
      </h2>

      {/* The address with the map directly under it, across the full width
          of the section. */}
      <div className="mt-8 lg:flex lg:flex-1 lg:flex-col">
        <div>
          <h3 className="eyebrow text-ink-500 dark:text-bone-300">
            {dict.visit.addressTitle}
          </h3>
          {address ? (
            <address className="mt-3 text-[1rem] leading-relaxed text-ink-800 not-italic dark:text-bone-100">
              {address}
            </address>
          ) : (
            <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-500 dark:text-bone-300">
              {dict.visit.addressPending}
            </p>
          )}
        </div>

        {showMap &&
          (clinic.mapsEmbedUrl ? (
            <iframe
              src={clinic.mapsEmbedUrl}
              title={`${clinic.name}, ${dict.visit.addressTitle}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="mt-4 aspect-[16/10] w-full rounded-lg border lg:aspect-auto lg:min-h-40 lg:flex-1 border-ink-900/12 bg-bone-100 dark:border-bone-100/12 dark:bg-ink-900"
            />
          ) : (
            <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-lg lg:aspect-auto lg:min-h-40 lg:flex-1">
              <Image
                src={photos.facadeNight.src}
                alt={photos.facadeNight.alt[locale]}
                placeholder="blur"
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="h-full w-full object-cover"
                style={{ objectPosition: photos.facadeNight.focus }}
              />
            </div>
          ))}
      </div>

      <div className="mt-9">
        <h3 className="eyebrow text-ink-500 dark:text-bone-300">
          {dict.visit.hoursTitle}
        </h3>
        {hasHours ? (
          <dl className="mt-3 space-y-2 text-[0.98rem]">
            {clinic.hours.map((rule) => (
              <div
                key={rule.days.join("-")}
                className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 border-b border-ink-900/8 pb-2 dark:border-bone-100/10"
              >
                <dt className="whitespace-nowrap text-ink-600 dark:text-bone-300">
                  {formatDayRange(rule.days, locale)}
                </dt>
                <dd className="whitespace-nowrap text-ink-900 tabular-nums dark:text-bone-50">
                  {formatHours(rule, dict.visit.closed)}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-500 dark:text-bone-300">
            {dict.visit.hoursPending}
          </p>
        )}
      </div>

      <div className="mt-9">
        <h3 className="eyebrow text-ink-500 dark:text-bone-300">
          {dict.visit.contactTitle}
        </h3>
        <ContactChannelGrid dict={dict} className="mt-4" />
        {clinic.phones.length === 0 && (
          <p className="mt-4 text-[0.9rem] leading-relaxed text-ink-500 dark:text-bone-300">
            {dict.visit.contactPending}
          </p>
        )}
        <h3 className="eyebrow mt-8 text-ink-500 dark:text-bone-300">
          {dict.visit.messagingTitle}
        </h3>
        <MessagingLinks dict={dict} className="mt-4" withWhatsApp iconOnly />
      </div>
    </div>
  );
}
