import { SITE_CONFIG } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { PublicSettings } from "@/lib/public-settings";
import { sectionLinks } from "./site-header";

interface SiteFooterProps {
  lang: Locale;
  dict: Dictionary;
  settings?: PublicSettings;
}

function safeHttps(url: string): string | null {
  try {
    return new URL(url).protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

// The footer always shows the name in Spanish. Extra bottom space so the floating WhatsApp button never covers it.
export function SiteFooter({ lang, dict, settings }: SiteFooterProps) {
  const social = [
    ["Instagram", settings?.instagramUrl],
    ["TikTok", settings?.tiktokUrl],
    ["YouTube", settings?.youtubeUrl],
  ].flatMap(([name, url]) => {
    const href = url ? safeHttps(url) : null;
    return href ? [{ name: name as string, href }] : [];
  });
  return (
    <footer className="border-t border-line bg-white pb-28 pt-10 text-center">
      <span lang="es" dir="ltr" className="text-xl font-extrabold text-brand">
        {SITE_CONFIG.brandName.es}
      </span>
      <nav aria-label={dict.footer.sections} className="mt-4">
        <ul className="flex flex-wrap justify-center gap-x-1 gap-y-1 px-4">
          {sectionLinks(lang, dict).map((link) => (
            <li key={link.href}>
              <a href={link.href} className="inline-block rounded-full px-3 py-2 text-sm font-semibold text-muted hover:text-brand-dark">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {social.length || settings?.contactEmail ? (
        <ul className="mt-3 flex flex-wrap justify-center gap-2 px-4 text-sm">
          {social.map((s) => (
            <li key={s.name}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full px-3 py-1.5 font-semibold text-brand-dark ring-1 ring-line hover:bg-blush">
                {s.name}
              </a>
            </li>
          ))}
          {settings?.contactEmail ? (
            <li>
              <a href={`mailto:${settings.contactEmail}`} dir="ltr" className="inline-block rounded-full px-3 py-1.5 font-semibold text-brand-dark ring-1 ring-line hover:bg-blush">
                {settings.contactEmail}
              </a>
            </li>
          ) : null}
        </ul>
      ) : null}
      <p className="mt-4 text-sm text-muted">© {dict.footer.rights}</p>
    </footer>
  );
}
