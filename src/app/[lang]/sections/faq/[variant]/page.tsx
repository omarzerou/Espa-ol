// Preview of one FAQ variation on its own (not linked from the site).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FAQ_VARIATIONS } from "@/components/sections/faq";
import { SectionPreviewShell } from "@/components/sections/preview-shell";
import { isLocale } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false, follow: false } };
// Preview-only page: a blocking render is fine, no loading shell needed.
export const instant = false;

export function generateStaticParams() {
  return FAQ_VARIATIONS.map(({ slug }) => ({ variant: slug }));
}

export default async function FaqVariationPage({ params }: PageProps<"/[lang]/sections/faq/[variant]">) {
  const { lang, variant } = await params;
  if (!isLocale(lang)) notFound();
  return <SectionPreviewShell lang={lang} section="faq" variant={variant} variations={FAQ_VARIATIONS} />;
}
