// Frame for the section preview pages (/[lang]/sections/<section>/<variant>): a thin menu to switch
// version and language, then the section on its own. Not linked from the site.
import Link from "next/link";
import { notFound } from "next/navigation";
import { HERO_FONT_VARIABLES } from "@/components/heroes/shared/fonts";
import type { Locale } from "@/i18n/config";

export interface SectionVariation {
  slug: string;
  name: string;
  Component: (props: { lang: Locale }) => React.ReactNode;
}

interface PreviewShellProps {
  lang: Locale;
  section: string;
  variant: string;
  variations: readonly SectionVariation[];
}

export function SectionPreviewShell({ lang, section, variant, variations }: PreviewShellProps) {
  const entry = variations.find(({ slug }) => slug === variant);
  if (!entry) notFound();
  const { Component } = entry;
  const base = `/${lang}/sections/${section}`;

  return (
    // The section sits between two grey bands standing in for its neighbours on the home page,
    // so its real height is visible (it is a slice of the page, not a full screen).
    <div data-hero-showcase className={`${HERO_FONT_VARIABLES} flex flex-1 flex-col bg-surface`}>
      <nav
        dir="ltr"
        className="flex flex-wrap gap-x-4 gap-y-1 px-5 pt-5 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-subtle md:px-8 md:pt-6"
      >
        {variations.map(({ slug, name }) => (
          <Link key={slug} href={`${base}/${slug}`} className={slug === variant ? "text-rose-700" : "hover:text-ink"}>
            0{slug} {name}
          </Link>
        ))}
        <Link href={`/${lang === "ar" ? "es" : "ar"}/sections/${section}/${variant}`} className="ms-auto hover:text-ink">
          {lang === "ar" ? "ES" : "AR"}
        </Link>
      </nav>
      <div aria-hidden="true" className="h-24 md:h-32" />
      <div className="border-y border-line bg-white">
        <Component lang={lang} />
      </div>
      <div aria-hidden="true" className="h-24 flex-1 md:h-32" />
    </div>
  );
}
