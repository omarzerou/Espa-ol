// Preview of one "Subscriptions" variation on its own (not linked from the site).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PLANS_VARIATIONS } from "@/components/sections/plans";
import { SectionPreviewShell } from "@/components/sections/preview-shell";
import { isLocale } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false, follow: false } };
// Preview-only page: a blocking render is fine, no loading shell needed.
export const instant = false;

export function generateStaticParams() {
  return PLANS_VARIATIONS.map(({ slug }) => ({ variant: slug }));
}

export default async function PlansVariationPage({ params }: PageProps<"/[lang]/sections/plans/[variant]">) {
  const { lang, variant } = await params;
  if (!isLocale(lang)) notFound();
  return <SectionPreviewShell lang={lang} section="plans" variant={variant} variations={PLANS_VARIATIONS} />;
}
