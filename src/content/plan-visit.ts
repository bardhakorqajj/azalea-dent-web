import { path, type Locale } from "@/i18n/config";

import type { Localised } from "./services";

/**
 * "Planifikoni vizitën" — for patients who come home for the summer or the
 * holidays and want their treatment done while they are here.
 *
 * The visit counts are deliberately worded as the site already describes each
 * treatment ("in stages", "more than one session may be needed"), not as
 * promises, and the page says the exact number is set at the examination.
 * The clinic should confirm or correct them.
 */

/** The old page's address; it now redirects to the section on the contact page. */
export const PLAN_VISIT_ROUTE = "/planifikoni-viziten";

/** The id of the "plan your visit" section on the contact page. */
export const PLAN_VISIT_ANCHOR = "planifikoni-viziten";

/** The id of the booking section above it, on the same page. */
export const CONTACT_FORM_ANCHOR = "kerkese-per-takim";

/** Where every "plan your visit" link goes. */
export function planVisitHref(locale: Locale): string {
  return `${path(locale, "/contact")}#${PLAN_VISIT_ANCHOR}`;
}

/** Whether a treatment usually fits in one stay. Drives the badge colour. */
export type StayFit = "yes" | "startEarly" | "twoTrips";

export type VisitRow = {
  id: string;
  label: Localised;
  visits: Localised;
  fit: StayFit;
  /** Where to read more: a landing page or an area of treatment. */
  href: string;
};

export const visitRows: VisitRow[] = [
  {
    id: "checkup",
    label: { sq: "Kontrolla dhe pastrimi", en: "Check-up and cleaning", de: "Kontrolle und Zahnreinigung" },
    visits: { sq: "Zakonisht një vizitë", en: "Usually one visit", de: "Meist ein Termin" },
    fit: "yes",
    href: "/services/stomatologji-e-pergjithshme",
  },
  {
    id: "fillings",
    label: { sq: "Mbushjet", en: "Fillings", de: "Füllungen" },
    visits: {
      sq: "Zakonisht një vizitë për dhëmb",
      en: "Usually one visit per tooth",
      de: "Meist ein Termin pro Zahn",
    },
    fit: "yes",
    href: "/services/endodonci",
  },
  {
    id: "whitening",
    label: { sq: "Zbardhimi i dhëmbëve", en: "Teeth whitening", de: "Zahnaufhellung" },
    visits: {
      sq: "Pas kontrollit dhe pastrimit",
      en: "After a check-up and cleaning",
      de: "Nach Kontrolle und Zahnreinigung",
    },
    fit: "yes",
    href: "/zbardhimi-i-dhembeve",
  },
  {
    id: "root-canal",
    label: { sq: "Mjekimi i kanalit", en: "Root canal treatment", de: "Wurzelbehandlung" },
    visits: {
      sq: "Një ose më shumë seanca, sipas dhëmbit",
      en: "One or more sessions, depending on the tooth",
      de: "Eine oder mehrere Sitzungen, je nach Zahn",
    },
    fit: "yes",
    href: "/mjekimi-i-kanalit",
  },
  {
    id: "crowns",
    label: { sq: "Kurorat", en: "Crowns", de: "Kronen" },
    visits: {
      sq: "Disa vizita: përgatitja dhe masa, pastaj fiksimi",
      en: "Several visits: preparation and impression, then fitting",
      de: "Mehrere Termine: Vorbereitung und Abdruck, dann Befestigung",
    },
    fit: "startEarly",
    href: "/kurora-zirkoni",
  },
  {
    id: "veneers",
    label: { sq: "Fasetat", en: "Veneers", de: "Veneers" },
    visits: {
      sq: "Disa vizita: përgatitja dhe masa, pastaj fiksimi",
      en: "Several visits: preparation and impression, then fitting",
      de: "Mehrere Termine: Vorbereitung und Abdruck, dann Befestigung",
    },
    fit: "startEarly",
    href: "/fasetat",
  },
  {
    id: "implants",
    label: { sq: "Implantet dentare", en: "Dental implants", de: "Zahnimplantate" },
    visits: {
      sq: "Në faza, me një periudhë shërimi ndërmjet",
      en: "In stages, with a healing period in between",
      de: "In Phasen, mit einer Heilungszeit dazwischen",
    },
    fit: "twoTrips",
    href: "/implante-dentare",
  },
  {
    id: "children",
    label: { sq: "Dhëmbët e fëmijëve", en: "Children's teeth", de: "Kinderzähne" },
    visits: { sq: "Zakonisht një vizitë", en: "Usually one visit", de: "Meist ein Termin" },
    fit: "yes",
    href: "/dentist-per-femije",
  },
];

export type PlanVisitCopy = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  lead: string;

  seasonsTitle: string;
  seasons: string[];
  hoursTitle: string;

  visitsTitle: string;
  visitsLead: string;
  colTreatment: string;
  colVisits: string;
  colStay: string;
  fit: Record<StayFit, string>;
  visitsNote: string;

  stepsTitle: string;
  steps: { title: string; detail: string }[];

  plannerTitle: string;
  plannerLead: string;
  arrival: string;
  departure: string;
  treatment: string;
  treatmentPlaceholder: string;
  treatmentUnsure: string;
  name: string;
  namePlaceholder: string;
  datesError: string;
  send: string;
  privacy: string;

  /** The WhatsApp message, in the patient's language. */
  message: {
    greeting: string;
    dates: string;
    treatment: string;
    name: string;
    referral: string;
  };

  formAlternative: string;
  formLink: string;

  /** The two cards at the top of the contact page, one for each kind of visitor. */
  choice: {
    localTitle: string;
    localBody: string;
    abroadTitle: string;
    abroadBody: string;
  };

  /** The band on the home page that leads here. */
  band: { eyebrow: string; title: string; body: string; cta: string; whatsapp: string };
};

/**
 * Appended to every message, whatever the language, so the clinic can count
 * the WhatsApp conversations that came from this page.
 */
export const PLAN_VISIT_TAG = "[Plan vizite]";

export const planVisitCopy: Record<Locale, PlanVisitCopy> = {
  sq: {
    metaTitle: "Planifikoni vizitën te dentisti në Prishtinë",
    metaDescription:
      "Vini në Kosovë për pushime verore ose festat e fundvitit? Planifikoni trajtimin dentar te Azalea Dent sipas ditëve që jeni në Prishtinë, me një mesazh në WhatsApp.",
    eyebrow: "Planifikoni vizitën",
    title: "Planifikoni vizitën",
    lead: "Nëse vini në Kosovë për verë ose për festat, na shkruani para se të arrini dhe ua përgatisim terminet sipas ditëve që jeni këtu.",

    seasonsTitle: "Kur të na shkruani",
    seasons: [
      "Vera (korrik dhe gusht) dhe festat e fundvitit janë periudhat kur shumë bashkatdhetarë vijnë në shtëpi, dhe terminet zihen më shpejt.",
      "Sa më herët të na shkruani, aq më lehtë i vendosim të gjitha vizitat brenda qëndrimit tuaj.",
      "Trajtimet që kërkojnë disa vizita, si kurorat dhe fasetat, planifikojini për ditët e para pas mbërritjes.",
    ],
    hoursTitle: "Orari i klinikës",

    visitsTitle: "Sa vizita kërkon secili trajtim",
    visitsLead: "Një udhëzim i përgjithshëm, që ta dini sa kohë t'i lini trajtimit gjatë qëndrimit.",
    colTreatment: "Trajtimi",
    colVisits: "Vizitat",
    colStay: "Brenda një qëndrimi?",
    fit: {
      yes: "Po",
      startEarly: "Po, nëse fillohet herët",
      twoTrips: "Zakonisht në dy udhëtime",
    },
    visitsNote: "Numri i saktë i vizitave caktohet pas ekzaminimit, sipas rastit tuaj.",

    stepsTitle: "Si funksionon",
    steps: [
      {
        title: "Na shkruani në WhatsApp",
        detail: "Me datat kur do të jeni në Prishtinë dhe trajtimin që dëshironi.",
      },
      {
        title: "Na tregoni për rastin tuaj",
        detail: "Çfarë ju shqetëson dhe, nëse keni, radiografi ose shënime nga dentisti i mëparshëm.",
      },
      {
        title: "Ju propozojmë terminet",
        detail: "Sipas ditëve që jeni këtu, që vizitat të mos përplasen me planet tuaja.",
      },
      {
        title: "Vizita e parë",
        detail: "Ekzaminimi konfirmon planin e trajtimit dhe koston përpara se të fillojë puna.",
      },
    ],

    plannerTitle: "Shkruani datat tuaja",
    plannerLead:
      "Plotësoni sa dini, dhe butoni hap WhatsApp me mesazhin të shkruar. Ju vetëm e dërgoni.",
    arrival: "Mbërrini më",
    departure: "Niseni më",
    treatment: "Trajtimi",
    treatmentPlaceholder: "Zgjidhni (opsionale)",
    treatmentUnsure: "Nuk jam i sigurt / tjetër",
    name: "Emri",
    namePlaceholder: "Emri juaj (opsionale)",
    datesError: "Data e nisjes duhet të jetë pas datës së mbërritjes.",
    send: "Vazhdo në WhatsApp",
    privacy: "Asgjë nuk ruhet në faqe: mesazhi shkon vetëm kur e dërgoni nga WhatsApp-i juaj.",

    message: {
      greeting: "Përshëndetje, dëshiroj të planifikoj një vizitë.",
      dates: "Do të jem në Prishtinë",
      treatment: "Trajtimi",
      name: "Emri",
      referral: "Si ju gjeta",
    },

    formAlternative: "Preferoni formularin?",
    formLink: "Kërkesë për takim",

    choice: {
      localTitle: "Jeni në Prishtinë?",
      localBody: "Dërgoni një kërkesë për takim ose një mesazh.",
      abroadTitle: "Vini nga jashtë Kosovës?",
      abroadBody: "Planifikoni vizitën sipas ditëve që jeni këtu, me WhatsApp.",
    },

    band: {
      eyebrow: "Vini nga jashtë Kosovës?",
      title: "Planifikoni trajtimin para se të arrini",
      body: "Na shkruani datat kur do të jeni në Prishtinë, për verë, për festat ose kurdo që vini, dhe ua përgatisim terminet sipas qëndrimit tuaj.",
      cta: "Planifikoni vizitën",
      whatsapp: "Shkruani në WhatsApp",
    },
  },

  en: {
    metaTitle: "Plan Your Dental Visit in Prishtina",
    metaDescription:
      "Coming to Kosovo for the summer or the holidays? Plan your dental treatment at Azalea Dent around the days you are in Prishtina, with one WhatsApp message.",
    eyebrow: "Plan your visit",
    title: "Plan your visit",
    lead: "If you are coming to Kosovo for the summer or the holidays, write to us before you arrive and we will arrange your appointments around the days you are here.",

    seasonsTitle: "When to write to us",
    seasons: [
      "Summer (July and August) and the end-of-year holidays are when many people from the diaspora come home, and appointments fill up faster.",
      "The earlier you write, the easier it is to fit every visit inside your stay.",
      "Plan treatments that take several visits, such as crowns and veneers, for the first days after you arrive.",
    ],
    hoursTitle: "Clinic hours",

    visitsTitle: "How many visits each treatment takes",
    visitsLead: "A general guide, so you know how much of your stay to set aside for treatment.",
    colTreatment: "Treatment",
    colVisits: "Visits",
    colStay: "Within one stay?",
    fit: {
      yes: "Yes",
      startEarly: "Yes, if started early",
      twoTrips: "Usually over two trips",
    },
    visitsNote: "The exact number of visits is set after the examination, for your case.",

    stepsTitle: "How it works",
    steps: [
      {
        title: "Message us on WhatsApp",
        detail: "With the dates you will be in Prishtina and the treatment you would like.",
      },
      {
        title: "Tell us about your case",
        detail: "What is bothering you and, if you have them, X-rays or notes from your previous dentist.",
      },
      {
        title: "We suggest appointments",
        detail: "Around the days you are here, so the visits do not clash with your plans.",
      },
      {
        title: "Your first visit",
        detail: "The examination confirms the treatment plan and its cost before any work begins.",
      },
    ],

    plannerTitle: "Enter your dates",
    plannerLead:
      "Fill in what you know, and the button opens WhatsApp with the message written. You only press send.",
    arrival: "Arriving on",
    departure: "Leaving on",
    treatment: "Treatment",
    treatmentPlaceholder: "Choose (optional)",
    treatmentUnsure: "Not sure / other",
    name: "Name",
    namePlaceholder: "Your name (optional)",
    datesError: "The leaving date must be after the arrival date.",
    send: "Continue in WhatsApp",
    privacy: "Nothing is stored on this site: the message only goes when you send it from your own WhatsApp.",

    message: {
      greeting: "Hello, I would like to plan a visit.",
      dates: "I will be in Prishtina",
      treatment: "Treatment",
      name: "Name",
      referral: "How I found you",
    },

    formAlternative: "Prefer the form?",
    formLink: "Appointment request",

    choice: {
      localTitle: "In Prishtina?",
      localBody: "Send an appointment request or a message.",
      abroadTitle: "Coming from abroad?",
      abroadBody: "Plan your visit around the days you are here, over WhatsApp.",
    },

    band: {
      eyebrow: "Coming from abroad?",
      title: "Plan your treatment before you arrive",
      body: "Send us the dates you will be in Prishtina, for the summer, the holidays or whenever you come, and we will arrange your appointments around your stay.",
      cta: "Plan your visit",
      whatsapp: "Message on WhatsApp",
    },
  },

  de: {
    metaTitle: "Zahnarztbesuch in Prishtina planen",
    metaDescription:
      "Sie kommen im Sommer oder über die Feiertage in den Kosovo? Planen Sie Ihre Zahnbehandlung bei Azalea Dent passend zu Ihren Tagen in Prishtina, mit einer WhatsApp-Nachricht.",
    eyebrow: "Besuch planen",
    title: "Besuch planen",
    lead: "Wenn Sie im Sommer oder über die Feiertage in den Kosovo kommen, schreiben Sie uns vor Ihrer Ankunft, und wir legen Ihre Termine passend zu Ihren Tagen hier.",

    seasonsTitle: "Wann Sie uns schreiben sollten",
    seasons: [
      "Im Sommer (Juli und August) und über die Feiertage zum Jahresende kommen viele aus der Diaspora nach Hause, und die Termine sind schneller vergeben.",
      "Je früher Sie schreiben, desto leichter passen alle Termine in Ihren Aufenthalt.",
      "Behandlungen mit mehreren Terminen, etwa Kronen und Veneers, planen Sie am besten für die ersten Tage nach Ihrer Ankunft.",
    ],
    hoursTitle: "Öffnungszeiten",

    visitsTitle: "Wie viele Termine eine Behandlung braucht",
    visitsLead: "Ein allgemeiner Überblick, damit Sie wissen, wie viel Zeit Ihres Aufenthalts Sie einplanen sollten.",
    colTreatment: "Behandlung",
    colVisits: "Termine",
    colStay: "In einem Aufenthalt?",
    fit: {
      yes: "Ja",
      startEarly: "Ja, bei frühem Beginn",
      twoTrips: "Meist über zwei Reisen",
    },
    visitsNote: "Die genaue Anzahl der Termine wird nach der Untersuchung festgelegt, für Ihren Fall.",

    stepsTitle: "So funktioniert es",
    steps: [
      {
        title: "Schreiben Sie uns auf WhatsApp",
        detail: "Mit den Tagen, an denen Sie in Prishtina sind, und der gewünschten Behandlung.",
      },
      {
        title: "Erzählen Sie uns von Ihrem Fall",
        detail: "Was Sie beschäftigt und, falls vorhanden, Röntgenbilder oder Notizen Ihres bisherigen Zahnarztes.",
      },
      {
        title: "Wir schlagen Termine vor",
        detail: "Passend zu Ihren Tagen hier, damit die Termine nicht mit Ihren Plänen kollidieren.",
      },
      {
        title: "Ihr erster Termin",
        detail: "Die Untersuchung bestätigt den Behandlungsplan und die Kosten, bevor die Arbeit beginnt.",
      },
    ],

    plannerTitle: "Ihre Daten eingeben",
    plannerLead:
      "Füllen Sie aus, was Sie wissen, und der Knopf öffnet WhatsApp mit der fertigen Nachricht. Sie müssen sie nur noch senden.",
    arrival: "Ankunft am",
    departure: "Abreise am",
    treatment: "Behandlung",
    treatmentPlaceholder: "Auswählen (optional)",
    treatmentUnsure: "Unsicher / Sonstiges",
    name: "Ihr Name",
    namePlaceholder: "Ihr Name (optional)",
    datesError: "Das Abreisedatum muss nach dem Ankunftsdatum liegen.",
    send: "Weiter zu WhatsApp",
    privacy: "Auf dieser Seite wird nichts gespeichert: Die Nachricht geht erst, wenn Sie sie aus Ihrem eigenen WhatsApp senden.",

    message: {
      greeting: "Hallo, ich möchte einen Besuch planen.",
      dates: "Ich bin in Prishtina",
      treatment: "Behandlung",
      name: "Name",
      referral: "So habe ich Sie gefunden",
    },

    formAlternative: "Lieber das Formular?",
    formLink: "Terminanfrage",

    choice: {
      localTitle: "Sie sind in Prishtina?",
      localBody: "Senden Sie eine Terminanfrage oder eine Nachricht.",
      abroadTitle: "Sie kommen aus dem Ausland?",
      abroadBody: "Planen Sie Ihren Besuch passend zu Ihren Tagen hier, per WhatsApp.",
    },

    band: {
      eyebrow: "Sie kommen aus dem Ausland?",
      title: "Planen Sie Ihre Behandlung vor der Ankunft",
      body: "Schreiben Sie uns, wann Sie in Prishtina sind, im Sommer, über die Feiertage oder wann immer Sie kommen, und wir legen Ihre Termine passend zu Ihrem Aufenthalt.",
      cta: "Besuch planen",
      whatsapp: "Auf WhatsApp schreiben",
    },
  },
};

/** `2027-07-12` → `12.07.2027`, the way all three languages write it. */
export function formatPlanDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : iso;
}

/**
 * The WhatsApp message the planner writes. Only the lines the patient filled
 * in are included; the tag at the end lets the clinic count these chats.
 */
export function planVisitMessage(
  locale: Locale,
  input: {
    arrival: string;
    departure: string;
    /** Already resolved to a label in the page's language. */
    treatment: string;
    name: string;
    /** Already resolved to a label in the page's language. */
    referral: string;
  },
): string {
  const m = planVisitCopy[locale].message;
  const dates =
    input.arrival && input.departure
      ? `${formatPlanDate(input.arrival)} - ${formatPlanDate(input.departure)}`
      : input.arrival
        ? `${formatPlanDate(input.arrival)} -`
        : input.departure
          ? `- ${formatPlanDate(input.departure)}`
          : "";

  return [
    m.greeting,
    dates ? `${m.dates}: ${dates}` : null,
    input.treatment ? `${m.treatment}: ${input.treatment}` : null,
    input.name.trim() ? `${m.name}: ${input.name.trim()}` : null,
    input.referral ? `${m.referral}: ${input.referral}` : null,
    "",
    PLAN_VISIT_TAG,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}
