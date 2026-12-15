import { notFound, permanentRedirect } from "next/navigation";

import { planVisitHref } from "@/content/plan-visit";
import { isLocale } from "@/i18n/config";

/**
 * "Planifikoni vizitën" used to be a page of its own; it is now a section of
 * the contact page. The old address stays alive for links already shared.
 */
export default async function PlanVisitRedirect({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  permanentRedirect(planVisitHref(locale));
}
