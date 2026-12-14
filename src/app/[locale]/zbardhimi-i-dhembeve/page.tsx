import type { Metadata } from "next";

import { landingMetadata, TreatmentLanding } from "@/components/sections/TreatmentLanding";

/** Copy, prices and links: `content/landing-pages.ts`. */
const ROUTE = "/zbardhimi-i-dhembeve";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return landingMetadata(ROUTE, params);
}

export default function Page({ params }: Props) {
  return <TreatmentLanding route={ROUTE} params={params} />;
}
