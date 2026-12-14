import type { Locale } from "@/i18n/config";

/**
 * ---------------------------------------------------------------------------
 * SINGLE SOURCE OF TRUTH FOR EVERY CLINIC FACT ON THE WEBSITE.
 * ---------------------------------------------------------------------------
 *
 * Everything the site states about Azalea Dent lives here. Edit this file to
 * update the website — no component needs to be touched.
 *
 * Fields set to `null` or `[]` are details that could NOT be verified from the
 * material provided (the clinic photographs and the Instagram handle). They are
 * deliberately left empty rather than invented: every section of the site hides
 * itself when its data is missing, so nothing false is ever published.
 *
 * Run `npm run dev` and the site shows a development-only checklist of anything
 * still missing. See CONTENT.md for the full fill-in guide.
 */

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type OpeningHours = {
  /** Days this rule applies to, e.g. ["mon","tue","wed","thu","fri"]. */
  days: Weekday[];
  /** 24h "HH:MM", or `null` for a closed day. */
  opens: string | null;
  closes: string | null;
};

export type TeamMember = {
  /** Full name exactly as the clinic writes it. */
  name: string;
  /** Role, e.g. "Dentist" / "Dentiste". Keep it factual. */
  role: Record<Locale, string>;
  /** Optional short bio. Only add what the clinic has actually published. */
  bio?: Record<Locale, string>;
  /**
   * Portrait in `src/assets/images/team/`, imported in `src/content/images.ts`.
   * Leave undefined and a typographic monogram card is shown instead.
   */
  photo?: string;
};

export type Testimonial = {
  quote: Record<Locale, string>;
  /** Patient's own attribution — never invent one. */
  author: string;
  source?: string;
};

export const clinic = {
  /** Verified — the shopfront and reception signage. */
  name: "Azalea Dent",
  descriptor: "Dental Clinic",

  /**
   * Other spellings of the same name that patients actually search for. These
   * are name variants, not extra claims: they go into `alternateName` on the
   * structured data so a search for "Azalea" or "Azalea Dent Prishtine"
   * resolves to this clinic. Do not add a name the clinic does not use.
   */
  alternateNames: [
    "Azalea",
    "Azalea Dent Prishtinë",
    "Azalea Dent Dental Clinic",
    "Klinika Dentare Azalea Dent",
  ] as string[],

  /** Verified — the clinic's Instagram profile. */
  social: {
    instagram: {
      handle: "azalea.dent",
      url: "https://www.instagram.com/azalea.dent/",
    },
    facebook: "https://www.facebook.com/profile.php?id=61578310892844" as
      | string
      | null,
    /** TODO: add the TikTok profile URL if there is one. */
    tiktok: null as string | null,
  },

  /**
   * Published phone numbers, in full international form so `tel:` links work
   * from abroad. The first is treated as the primary line.
   */
  phones: ["+383 48 306 376", "+383 43 779 909"] as string[],

  /** WhatsApp number — international digits only, no spaces or "+". */
  whatsapp: "38348306376" as string | null,

  /** Viber number — international form, used to build `viber://` links. */
  viber: "+38348306376" as string | null,

  email: "azaleadent@hotmail.com" as string | null,

  /** The street address shown on the contact page and in local SEO. */
  address: {
    street: "Holger Petersen",
    locality: "Prishtinë",
    postalCode: "10000",
    /** ISO 3166-1 alpha-2. */
    country: "XK",
  } as {
    street: string;
    locality: string;
    region?: string;
    postalCode?: string;
    country: string;
  } | null,

  /**
   * Decimal coordinates, taken from the clinic's own Google Maps URL — the
   * same pair `mapsEmbedUrl` below centres on. Published in the `Dentist`
   * structured data, which is what lets Google tie the site to this point on
   * the map rather than resolving the street address on its own.
   */
  geo: { latitude: 42.6390286, longitude: 21.1638098 } as {
    latitude: number;
    longitude: number;
  } | null,

  /** The clinic's Google Maps share link. */
  mapsUrl: "https://maps.app.goo.gl/izaVgzz7tqvfkv3C6" as string | null,

  /**
   * Google Maps embed, centred on the clinic's coordinates. This form needs no
   * API key. To show a labelled pin instead, replace it with the `src` value
   * from Google Maps' own "Share → Embed a map" dialog.
   */
  mapsEmbedUrl:
    "https://www.google.com/maps?q=42.6390286,21.1638098&z=17&output=embed" as
      | string
      | null,

  /** Opening hours. `opens: null` marks a closed day. */
  hours: [
    {
      days: ["mon", "tue", "wed", "thu", "fri"],
      opens: "14:00",
      closes: "20:00",
    },
    { days: ["sat", "sun"], opens: null, closes: null },
  ] as OpeningHours[],

  /**
   * The clinical team. Add one entry per dentist exactly as the clinic
   * publishes their name and title. Do not add credentials that are not
   * published by the clinic itself.
   */
  team: [
    {
      name: "Dr. Spec. Arbëreshë Korçaj",
      role: { sq: "Mjeke specialiste", en: "Specialist dentist", de: "Fachzahnärztin" },
      bio: {
        sq: "Dr. Spec. Arbëreshë Korçaj ka përfunduar Fakultetin e Mjekësisë, dega e Stomatologjisë, në Universitetin e Prishtinës „Hasan Prishtina“, dhe është specializuar në kirurgji orale. Aktualisht është kandidate për doktoraturë (PhD). Ka rreth shtatë vjet përvojë pune në stomatologji.",
        en: "Dr. Spec. Arbëreshë Korçaj graduated in Dentistry from the Faculty of Medicine at the University of Prishtina “Hasan Prishtina” and specialised in oral surgery. She is currently a PhD candidate and has around seven years of experience in dentistry.",
        de: "Dr. Spec. Arbëreshë Korçaj hat Zahnmedizin an der Medizinischen Fakultät der Universität Prishtina „Hasan Prishtina“ studiert und sich auf Oralchirurgie spezialisiert. Derzeit ist sie Doktorandin (PhD) und verfügt über rund sieben Jahre Berufserfahrung in der Zahnmedizin.",
      },
    },
  ] as TeamMember[],

  /**
   * Patient testimonials. Intentionally empty — the section stays hidden.
   * To switch it on later, add reviews the clinic has actually received, with
   * the patient's consent.
   */
  testimonials: [] as Testimonial[],

  /**
   * The year the clinic opened. Shown in structured data when set; leave
   * `null` while unconfirmed.
   */
  foundingYear: 2025 as number | null,
} as const;

export type Clinic = typeof clinic;

/** The primary published number, or `null` when none is configured. */
export function primaryPhone(): string | null {
  return clinic.phones[0] ?? null;
}

/** `tel:` href for a number, defaulting to the primary line. */
export function telHref(phone: string | null = primaryPhone()): string | null {
  if (!phone) return null;
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** `viber://` deep link, which opens the Viber app on a phone. */
export function viberHref(): string | null {
  if (!clinic.viber) return null;
  return `viber://chat?number=${encodeURIComponent(clinic.viber.replace(/[^\d+]/g, ""))}`;
}

/** `wa.me` href with an optional pre-filled message. */
export function whatsappHref(message?: string): string | null {
  if (!clinic.whatsapp) return null;
  const digits = clinic.whatsapp.replace(/\D/g, "");
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${query}`;
}

/** `mailto:` href, optionally pre-filled with a subject and body. */
export function mailtoHref(
  options: { subject?: string; body?: string } = {},
): string | null {
  if (!clinic.email) return null;

  /* Built by hand rather than with URLSearchParams, which encodes spaces as
     "+" — correct for form data, but mail clients paste it literally into the
     message body. */
  const parts: string[] = [];
  if (options.subject)
    parts.push(`subject=${encodeURIComponent(options.subject)}`);
  if (options.body) parts.push(`body=${encodeURIComponent(options.body)}`);

  return `mailto:${clinic.email}${parts.length ? `?${parts.join("&")}` : ""}`;
}

/**
 * The published, human-readable form of a messaging number. WhatsApp and Viber
 * store the number as bare digits for their link formats, but a patient should
 * read it the same way it appears everywhere else on the site, so it is matched
 * back to the published phone list where possible.
 */
export function displayNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  const published = clinic.phones.find(
    (phone) => phone.replace(/\D/g, "") === digits,
  );
  return published ?? `+${digits}`;
}

/** Single-line address, e.g. "Holger Petersen, 10000 Prishtinë". */
export function formatAddress(): string | null {
  const a = clinic.address;
  if (!a) return null;
  const town = [a.postalCode, a.locality].filter(Boolean).join(" ");
  return [a.street, town, a.region].filter(Boolean).join(", ");
}

/**
 * Lists the clinic facts that are still unset. Used by the development-only
 * checklist. `geo`, `testimonials` and `foundingYear` are deliberate omissions
 * rather than gaps, so they are not reported.
 */
export function missingClinicFacts(): string[] {
  const missing: string[] = [];
  if (clinic.phones.length === 0) missing.push("phones");
  if (!clinic.email) missing.push("email");
  if (!clinic.address) missing.push("address");
  if (!clinic.mapsEmbedUrl) missing.push("mapsEmbedUrl");
  if (clinic.hours.length === 0) missing.push("hours");
  if (clinic.team.length === 0) missing.push("team");
  return missing;
}
