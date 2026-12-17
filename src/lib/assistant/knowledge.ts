import { clinic, formatAddress } from "@/content/clinic";
import { formatPrice, priceGroups } from "@/content/prices";
import { services } from "@/content/services";
import { sq } from "@/i18n/dictionaries/sq";
import { en } from "@/i18n/dictionaries/en";
import { formatDayRange, formatHours } from "@/lib/hours";

/**
 * Everything the chat assistant may state about the clinic, written out as
 * plain text from the same content files the pages render. Nothing here is
 * typed by hand: a price changed in `content/prices.ts` is the price the
 * assistant quotes on the next deploy.
 *
 * The text is built once per server instance and never varies between
 * requests (no dates, no visitor data), so the system prompt stays one
 * stable prefix that the API can cache.
 */

function clinicFacts(): string {
  const hours = clinic.hours
    .map((rule) => `- ${formatDayRange(rule.days, "en")}: ${formatHours(rule, "closed")}`)
    .join("\n");

  return [
    `Name: ${clinic.name} (${clinic.descriptor}), Prishtina, Kosovo.`,
    `Address: ${formatAddress() ?? "not published"}. Ground floor, direct entrance from the street, illuminated sign above the door.`,
    `Phones: ${clinic.phones.join(", ")}.`,
    clinic.whatsapp ? `WhatsApp and Viber: ${clinic.phones[0]}.` : "",
    clinic.email ? `Email: ${clinic.email}.` : "",
    `Instagram: @${clinic.social.instagram.handle}.`,
    `Opening hours:\n${hours}`,
    "Appointments: patients send a request from the website (the 'Cakto takim' button, or the form on the contact page) or write on WhatsApp/Viber/Instagram. The clinic then contacts them to confirm the date and time. A request is not a confirmed appointment until the clinic replies.",
    "Patients visiting from abroad (for example the diaspora in Germany, Switzerland or elsewhere) can plan their treatment around the dates they are in Prishtina: the website has a 'Planifikoni vizitën' page and they can send their dates on WhatsApp.",
  ]
    .filter(Boolean)
    .join("\n");
}

function treatments(): string {
  return services
    .map((service) => {
      const highlights = service.highlights.map((item) => item.en).join("; ");
      const body = service.body.map((paragraph) => paragraph.en).join(" ");
      return [
        `## ${service.title.sq} / ${service.title.en}`,
        service.summary.en,
        body,
        highlights ? `Key points: ${highlights}.` : "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");
}

function priceList(): string {
  return priceGroups
    .map((group) => {
      const rows = group.items
        .map((item) => `- ${item.name.sq} (${item.name.en}): ${formatPrice(item.price)}`)
        .join("\n");
      return `## ${group.title.sq} / ${group.title.en}\n${rows}`;
    })
    .join("\n\n");
}

function faq(): string {
  const pairs = [...sq.faq.items, ...en.faq.items];
  return pairs.map((item) => `Q: ${item.question}\nA: ${item.answer}`).join("\n\n");
}

let cached: string | null = null;

/** The clinic's facts, treatments, full price list and FAQ, as one text. */
export function assistantKnowledge(): string {
  cached ??= [
    "# Clinic",
    clinicFacts(),
    "# Treatments",
    treatments(),
    "# Price list (euro, the clinic's printed sheet)",
    priceList(),
    "# Frequently asked questions",
    faq(),
  ].join("\n\n");
  return cached;
}
