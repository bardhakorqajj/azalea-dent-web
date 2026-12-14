import { describe, expect, it } from "vitest";

import { landingLinksFor, landingPages } from "@/content/landing-pages";
import { photos } from "@/content/images";
import { services } from "@/content/services";
import { locales } from "@/i18n/config";
import { landingPrices, landingSchema } from "@/lib/schema";
import sitemap from "@/app/sitemap";

const slugs = services.map((s) => s.slug);

describe("treatment landing pages", () => {
  it.each(landingPages.map((p) => [p.route, p] as const))(
    "%s quotes prices that still exist on the clinic's sheet",
    (_route, page) => {
      // Named rather than filtered, so a rename in `prices.ts` fails here
      // instead of silently dropping a row from the page.
      expect(landingPrices(page)).toHaveLength(page.priceNames.length);
    },
  );

  it.each(landingPages.map((p) => [p.route, p] as const))(
    "%s belongs to a real area of treatment and links only to real ones",
    (_route, page) => {
      expect(slugs).toContain(page.parent);
      expect(page.related[0]).toBe(page.parent);
      for (const slug of page.related) expect(slugs).toContain(slug);
      expect(photos[page.photo]).toBeDefined();
    },
  );

  it.each(landingPages.map((p) => [p.route, p] as const))(
    "%s has the same shape of copy in every language",
    (_route, page) => {
      const sq = page.copy.sq;
      for (const locale of locales) {
        const copy = page.copy[locale];
        expect(copy.what).toHaveLength(sq.what.length);
        expect(copy.when).toHaveLength(sq.when.length);
        expect(copy.stages).toHaveLength(sq.stages.length);
        expect(copy.goodToKnow).toHaveLength(sq.goodToKnow.length);
        expect(page.label[locale].trim()).not.toBe("");
      }
    },
  );

  it("does not add a treatment: every page hangs off one of the eight", () => {
    expect(services).toHaveLength(8);
    const linked = slugs.flatMap((slug) => landingLinksFor(slug).map((l) => l.route));
    for (const page of landingPages) expect(linked).toContain(page.route);
    expect(linked).toContain("/implante-dentare");
  });

  it("has unique routes", () => {
    const routes = landingPages.map((p) => p.route);
    expect(new Set(routes).size).toBe(routes.length);
  });

  it("is listed in the sitemap in every language", () => {
    const urls = sitemap().map((entry) => new URL(entry.url).pathname);
    for (const page of landingPages) {
      expect(urls).toContain(page.route);
      expect(urls).toContain(`/en${page.route}`);
      expect(urls).toContain(`/de${page.route}`);
    }
  });

  it("publishes a procedure with the page's prices as offers", () => {
    const page = landingPages[0]!;
    const { nodes, procedureId } = landingSchema("sq", "https://example.org/x", page);
    expect(nodes[0]?.["@id"]).toBe(procedureId);
    const service = nodes[1] as { hasOfferCatalog?: { itemListElement: unknown[] } };
    expect(service.hasOfferCatalog?.itemListElement).toHaveLength(page.priceNames.length);
  });
});
