import Image from "next/image";

import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { teamPhotos } from "@/content/team-photos";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { PublicTeamMember } from "@/lib/public/team";
import { initials } from "@/lib/utils";

function Portrait({ member, sizes }: { member: PublicTeamMember; sizes: string }) {
  const photo = member.photo ? teamPhotos[member.photo] : undefined;

  return (
    <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-full bg-ink-900 dark:bg-ink-950">
      {photo ? (
        <Image
          src={photo}
          alt={member.name}
          placeholder="blur"
          sizes={sizes}
          className="h-full w-full object-cover"
        />
      ) : member.photoUrl ? (
        /* An uploaded portrait. No `placeholder="blur"`: there is no build-time
           blur data for a file the clinic added after the build. */
        <Image
          src={member.photoUrl}
          alt={member.name}
          width={480}
          height={480}
          sizes={sizes}
          className="h-full w-full object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center font-display text-[1.8rem] text-gold-400 sm:text-[3rem]"
        >
          {initials(member.name)}
        </span>
      )}
    </div>
  );
}

function NameAndRole({ member, locale }: { member: PublicTeamMember; locale: Locale }) {
  return (
    <>
      <h3 className="text-[1.25rem] leading-snug sm:text-[1.4rem] text-ink-900 dark:text-bone-50">
        {member.name}
      </h3>
      <p className="eyebrow mt-2.5 text-gold-700 dark:text-gold-400">
        {member.role[locale]}
      </p>
    </>
  );
}

/**
 * Renders nothing until real team members are added in `content/clinic.ts`.
 * Each dentist is one row: portrait and name on the left, bio on the right.
 */
export function Team({
  locale,
  dict,
  members,
}: {
  locale: Locale;
  dict: Dictionary;
  /** Resolved by the caller: the dashboard's team, or the shipped list. */
  members: PublicTeamMember[];
}) {
  if (members.length === 0) return null;

  return (
    <Section surface="bone-warm">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow={dict.team.eyebrow}
            title={dict.team.title}
            lead={dict.team.lead}
          />
        </Reveal>

        {/* One row per dentist: portrait, name and role on the left, the bio
            beside them. On a phone a small portrait sits beside the name,
            with the bio underneath. */}
        <ul className="mt-12 max-w-5xl space-y-14">
          {members.map((member, index) => (
            <li key={member.name}>
              <Reveal delay={Math.min(index * 70, 240)}>
                <div className="grid items-center gap-6 rounded-lg border border-ink-900/10 bg-bone-50/70 p-5 sm:grid-cols-[15rem_1fr] sm:gap-12 sm:border-0 sm:bg-transparent sm:p-0 dark:border-bone-100/10 dark:bg-ink-950/40 sm:dark:bg-transparent">
                  <div className="flex items-center gap-5 sm:block sm:w-full sm:max-w-[15rem] sm:text-center">
                    <div className="w-24 shrink-0 sm:w-full">
                      <Portrait
                        member={member}
                        sizes="(min-width: 640px) 15rem, 6rem"
                      />
                    </div>
                    <div className="sm:mt-6">
                      <NameAndRole member={member} locale={locale} />
                    </div>
                  </div>
                  {member.bio && (
                    <p className="text-[1rem] leading-relaxed text-ink-600 sm:border-l sm:border-gold-500/50 sm:pl-10 sm:text-[1.0625rem] dark:text-bone-300 dark:sm:border-gold-400/40">
                      {member.bio[locale]}
                    </p>
                  )}
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
