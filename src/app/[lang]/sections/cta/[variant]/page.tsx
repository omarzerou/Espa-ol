// Preview of one closing call-to-action variation on its own (not linked from the site).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CTA_VARIATIONS } from "@/components/sections/cta";
import { SectionPreviewShell } from "@/components/sections/preview-shell";
import { isLocale } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false, follow: false } };
// Preview-only page: a blocking render is fine, no loading shell needed.
export const instant = false;

export function generateStaticParams() {
  return CTA_VARIATIONS.map(({ slug }) => ({ variant: slug }));
}

export default async function CtaVariationPage({ params }: PageProps<"/[lang]/sections/cta/[variant]">) {
  const { lang, variant } = await params;
  if (!isLocale(lang)) notFound();
  return <SectionPreviewShell lang={lang} section="cta" variant={variant} variations={CTA_VARIATIONS} />;
}
