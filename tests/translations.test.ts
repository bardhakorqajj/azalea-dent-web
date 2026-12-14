import { describe, expect, it } from "vitest";

import { clinic } from "@/content/clinic";
import type { TeamMemberRow } from "@/lib/db/types";
import {
  teamMemberWithShippedTranslations,
  withShippedTranslations,
} from "@/lib/public/translations";

describe("withShippedTranslations", () => {
  const shipped = { sq: "Ortodonci", en: "Orthodontics", de: "Kieferorthopädie" };

  it("fills a language the stored row is missing while its Albanian is unchanged", () => {
    expect(withShippedTranslations({ sq: "Ortodonci", en: "Orthodontics" }, shipped)).toEqual(
      shipped,
    );
  });

  it("never replaces a language the clinic has typed", () => {
    const stored = { sq: "Ortodonci", en: "Orthodontics", de: "Zahnspangen" };
    expect(withShippedTranslations(stored, shipped).de).toBe("Zahnspangen");
  });

  it("treats a blank field as missing", () => {
    expect(withShippedTranslations({ sq: "Ortodonci", de: "  " }, shipped).de).toBe(
      "Kieferorthopädie",
    );
  });

  it("uses nothing once the Albanian has been rewritten", () => {
    const stored = { sq: "Ortodonci dhe retainerë", en: "Orthodontics" };
    expect(withShippedTranslations(stored, shipped)).toEqual(stored);
  });

  it("leaves the row alone when there is nothing shipped to match", () => {
    const stored = { sq: "Shërbim i ri" };
    expect(withShippedTranslations(stored, undefined)).toEqual(stored);
    expect(withShippedTranslations(null, shipped)).toEqual({});
  });
});

describe("teamMemberWithShippedTranslations", () => {
  const shipped = clinic.team[0]!;
  const row = (over: Partial<TeamMemberRow>): TeamMemberRow => ({
    id: "1",
    name: shipped.name,
    slug: "x",
    role: { ...shipped.role },
    bio: {},
    qualifications: [],
    specialties: [],
    photo_id: null,
    socials: {},
    is_active: true,
    position: 0,
    created_at: new Date(),
    updated_at: new Date(),
    ...over,
  });

  it("shows the shipped bio for a row imported with an empty one", () => {
    const result = teamMemberWithShippedTranslations(row({ bio: {} }));
    expect(result.bio).toEqual(shipped.bio);
  });

  it("matches the shipped member despite case or accent differences", () => {
    const result = teamMemberWithShippedTranslations(
      row({ name: shipped.name.toUpperCase().replace("Ë", "E"), bio: { sq: " " } }),
    );
    expect(result.bio.sq).toBe(shipped.bio?.sq);
  });

  it("keeps a bio the clinic typed in the dashboard", () => {
    const result = teamMemberWithShippedTranslations(row({ bio: { sq: "Tekst tjetër." } }));
    expect(result.bio).toEqual({ sq: "Tekst tjetër." });
  });
});
