import type { ReactNode } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { AUTH_COPY } from "@/i18n/app/auth-copy";
import { signOut } from "@/lib/auth/actions";
import { Icon } from "./icons";
import { BottomTabs, LangSwitch, SidebarLinks, type NavItem } from "./nav-links";

interface AppShellProps {
  lang: Locale;
  /** Small label under the brand, e.g. "Admin". */
  area: string;
  nav: readonly NavItem[];
  /** Mobile tab bar; defaults to `nav`. */
  tabs?: readonly NavItem[];
  userName: string;
  children: ReactNode;
}

// Layout of every private area (admin now; student and teacher panels next):
// sidebar on desktop, tab bar at the bottom on mobile.
export function AppShell({ lang, area, nav, tabs, userName, children }: AppShellProps) {
  const signOutLabel = AUTH_COPY[lang].signOut;

  return (
    <div className="flex min-h-dvh flex-1 bg-canvas text-ink">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-e border-rose-100 bg-white px-4 py-6 md:flex">
        <Link href={`/${lang}`} className="px-3.5">
          <span className="block text-[17px] font-semibold text-rose-900">{SITE_CONFIG.brandName[lang]}</span>
          <span className="mt-0.5 block text-[12px] uppercase tracking-[0.14em] text-rose-500">{area}</span>
        </Link>
        <nav className="mt-8 flex-1" aria-label={area}>
          <SidebarLinks items={nav} />
        </nav>
        <div className="border-t border-rose-100 px-3.5 pt-4 text-[13px]">
          <p className="truncate text-muted">{userName}</p>
          <form action={signOut} className="mt-2">
            <input type="hidden" name="lang" value={lang} />
            <button type="submit" className="flex items-center gap-2 text-rose-700 hover:underline">
              <Icon name="logout" className="h-4 w-4" />
              {signOutLabel}
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-rose-100 bg-white px-4 py-3 md:hidden">
          <div className="min-w-0">
            <span className="block truncate text-[15px] font-semibold text-rose-900">{SITE_CONFIG.brandName[lang]}</span>
            <span className="block text-[11px] uppercase tracking-[0.14em] text-rose-500">{area}</span>
          </div>
          <form action={signOut}>
            <input type="hidden" name="lang" value={lang} />
            <button type="submit" aria-label={signOutLabel} className="rounded-full p-2 text-rose-700 hover:bg-rose-50">
              <Icon name="logout" />
            </button>
          </form>
        </header>
        <div className="flex justify-end px-4 pt-3 md:px-10">
          <LangSwitch lang={lang} />
        </div>
        <main className="flex-1 px-4 pb-28 pt-2 md:px-10 md:pb-12">{children}</main>
      </div>
      <BottomTabs items={tabs ?? nav} />
    </div>
  );
}
