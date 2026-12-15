import type { StaticImageData } from "next/image";

import type { ServiceCategory } from "@/content/service-categories";

type Localised = { sq: string; en: string; de: string };

export type BeforeAfterCase = {
  /** Separate photographs of the same view, taken the same way: the slider lays one over the other. */
  before: StaticImageData;
  after: StaticImageData;
  /** Which chip the case shows under on the gallery page. */
  category: ServiceCategory;
  /** What the photographs show, in each language. */
  alt: Localised;
  caption: Localised;
};

/**
 * Before and after cases for the comparison slider on the gallery page.
 *
 * Empty on purpose, and the section stays hidden while it is. The slider needs
 * two separate photographs per case (the same angle, framing and light), not
 * the stacked, watermarked pairs in `workPhotos`. Every case needs the
 * patient's written permission before it goes online. To add one:
 *
 *   import case01Before from "@/assets/images/case-01-before.jpg";
 *   import case01After from "@/assets/images/case-01-after.jpg";
 *   { before: case01Before, after: case01After, category: "aesthetic", alt: {...}, caption: {...} }
 */
export const beforeAfterCases: BeforeAfterCase[] = [];
