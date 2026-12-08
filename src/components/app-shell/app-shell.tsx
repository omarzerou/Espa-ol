import type { ReactNode } from "react";
import Link from "next/link";
import { AccountMenu, type AccountMenuLink } from "@/components/account/account-menu";
import { Avatar } from "@/components/account/avatar";
import { SITE_CONFIG } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { ACCOUNT_COPY } from "@/i18n/app/account-copy";
import { signOut } from "@/lib/auth/actions";
import { Icon } from "./icons";
import { BottomTabs, LangSwitch, SidebarLinks, type NavItem } from "./nav-links";

export interface ShellUser {
  name: string;
  email: string;
  avatar: string | null;
}

interface AppShellProps {
  lang: Locale;
  /** Small label under the brand, e.g. "Admin". */
  area: string;
  nav: readonly NavItem[];
  /** Mobile tab bar; defaults to `nav`. */
  tabs?: readonly NavItem[];
  user: ShellUser;
  /** Home of this area: the brand links here, never to the public site. */
  homeHref: string;
  accountHref: string;
  /** Students only: link to their plan inside the account page. */
  planHref?: string;
  children: ReactNode;
}

// Layout of every private area: sidebar on desktop, tab bar at the bottom on mobile,
// and an avatar menu (account, plan, public site, sign out) in the top bar.
export function AppShell({ lang, area, nav, tabs, user, homeHref, accountHref, planHref, children }: AppShellProps) {
  const copy = ACCOUNT_COPY[lang].menu;
  const links: AccountMenuLink[] = [
    { href: accountHref, label: copy.account },
    ...(planHref ? [{ href: planHref, label: copy.plan }] : []),
    { href: `/${lang}`, label: copy.site },
  ];

  const brand = (size: "lg" | "sm") => (
    <Link href={homeHref} className="block min-w-0">
      <span className={`block truncate font-semibold text-rose-900 ${size === "lg" ? "text-[17px]" : "text-[15px]"}`}>
        {SITE_CONFIG.brandName[lang]}
      </span>
      <span className={`block uppercase tracking-[0.14em] text-rose-500 ${size === "lg" ? "mt-0.5 text-[12px]" : "text-[11px]"}`}>{area}</span>
    </Link>
  );

  return (
    <div className="flex min-h-dvh flex-1 bg-canvas text-ink">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-e border-rose-100 bg-white px-4 py-6 md:flex">
        <div className="px-3.5">{brand("lg")}</div>
        <nav className="mt-8 flex-1" aria-label={area}>
          <SidebarLinks items={nav} />
        </nav>
        <Link href={accountHref} className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 hover:bg-rose-50/60">
          <Avatar name={user.name} avatar={user.avatar} size={34} />
          <span className="min-w-0">
            <span className="block truncate text-[13.5px] font-medium text-ink">{user.name}</span>
            <span className="block text-[12px] text-subtle">{copy.account}</span>
          </span>
        </Link>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-rose-100 bg-white/90 px-4 py-2.5 backdrop-blur md:static md:border-0 md:bg-transparent md:px-10 md:pt-4 md:backdrop-blur-none">
          <div className="min-w-0 md:hidden">{brand("sm")}</div>
          <div className="ms-auto flex items-center gap-4">
            <LangSwitch lang={lang} />
            <AccountMenu
              label={copy.open}
              name={user.name}
              email={user.email}
              links={links}
              trigger={<Avatar name={user.name} avatar={user.avatar} size={36} />}
              footer={
                <form action={signOut}>
                  <input type="hidden" name="lang" value={lang} />
                  <button type="submit" className="flex w-full items-center gap-2 py-1 text-[14px] text-rose-700 hover:underline">
                    <Icon name="logout" className="h-4 w-4" />
                    {copy.signOut}
                  </button>
                </form>
              }
            />
          </div>
        </header>
        <main className="flex-1 px-4 pb-28 pt-3 md:px-10 md:pb-12">{children}</main>
      </div>
      <BottomTabs items={tabs ?? nav} />
    </div>
  );
}
