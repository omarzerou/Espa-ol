// Preview of one "Levels" variation on its own (not linked from the site).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LEVELS_VARIATIONS } from "@/components/sections/levels";
import { SectionPreviewShell } from "@/components/sections/preview-shell";
import { isLocale } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false, follow: false } };
// Preview-only page: a blocking render is fine, no loading shell needed.
export const instant = false;

export function generateStaticParams() {
  return LEVELS_VARIATIONS.map(({ slug }) => ({ variant: slug }));
}

export default async function LevelsVariationPage({ params }: PageProps<"/[lang]/sections/levels/[variant]">) {
  const { lang, variant } = await params;
  if (!isLocale(lang)) notFound();
  return <SectionPreviewShell lang={lang} section="levels" variant={variant} variations={LEVELS_VARIATIONS} />;
}
