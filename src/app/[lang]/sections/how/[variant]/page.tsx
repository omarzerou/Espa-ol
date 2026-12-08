// Preview of one "How it works" variation on its own (not linked from the site).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HOW_VARIATIONS } from "@/components/sections/how-it-works";
import { SectionPreviewShell } from "@/components/sections/preview-shell";
import { isLocale } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false, follow: false } };
// Preview-only page: a blocking render is fine, no loading shell needed.
export const instant = false;

export function generateStaticParams() {
  return HOW_VARIATIONS.map(({ slug }) => ({ variant: slug }));
}

export default async function HowVariationPage({ params }: PageProps<"/[lang]/sections/how/[variant]">) {
  const { lang, variant } = await params;
  if (!isLocale(lang)) notFound();
  return <SectionPreviewShell lang={lang} section="how" variant={variant} variations={HOW_VARIATIONS} />;
}
