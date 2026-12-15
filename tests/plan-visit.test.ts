import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import {
  PLAN_VISIT_ANCHOR,
  PLAN_VISIT_ROUTE,
  PLAN_VISIT_TAG,
  formatPlanDate,
  planVisitCopy,
  planVisitHref,
  planVisitMessage,
  visitRows,
} from "@/content/plan-visit";
import { landingPages } from "@/content/landing-pages";
import { services } from "@/content/services";
import { locales } from "@/i18n/config";

describe("plan your visit", () => {
  it("links every row to a page that exists", () => {
    const routes = new Set([
      "/implante-dentare",
      ...landingPages.map((page) => page.route),
      ...services.map((service) => `/services/${service.slug}`),
    ]);
    for (const row of visitRows) expect(routes).toContain(row.href);
  });

  it("has the same shape of copy in every language", () => {
    const sq = planVisitCopy.sq;
    for (const locale of locales) {
      const copy = planVisitCopy[locale];
      expect(copy.seasons).toHaveLength(sq.seasons.length);
      expect(copy.steps).toHaveLength(sq.steps.length);
      for (const row of visitRows) {
        expect(row.label[locale].trim()).not.toBe("");
        expect(row.visits[locale].trim()).not.toBe("");
      }
    }
  });

  it("writes only the lines the patient filled in, and tags the message", () => {
    const message = planVisitMessage("sq", {
      arrival: "2027-07-12",
      departure: "2027-08-03",
      treatment: "Kurorat",
      name: "",
      referral: "Instagram",
    });
    expect(message).toContain("Do të jem në Prishtinë: 12.07.2027 – 03.08.2027");
    expect(message).toContain("Trajtimi: Kurorat");
    expect(message).toContain("Si ju gjeta: Instagram");
    expect(message).not.toContain("Emri:");
    expect(message.endsWith(PLAN_VISIT_TAG)).toBe(true);
  });

  it("still makes a message when nothing is filled in", () => {
    const message = planVisitMessage("en", {
      arrival: "",
      departure: "",
      treatment: "",
      name: "  ",
      referral: "",
    });
    expect(message).toBe(`Hello, I would like to plan a visit.\n\n${PLAN_VISIT_TAG}`);
  });

  it("formats dates the same way in every language", () => {
    expect(formatPlanDate("2027-12-24")).toBe("24.12.2027");
  });

  it("lives on the contact page, and its old address is not in the sitemap", () => {
    expect(planVisitHref("sq")).toBe(`/contact#${PLAN_VISIT_ANCHOR}`);
    expect(planVisitHref("de")).toBe(`/de/contact#${PLAN_VISIT_ANCHOR}`);
    const urls = sitemap().map((entry) => new URL(entry.url).pathname);
    expect(urls).not.toContain(PLAN_VISIT_ROUTE);
  });
});
