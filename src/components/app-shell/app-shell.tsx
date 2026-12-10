import type { ReactNode } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { AccountMenu, type AccountMenuLink } from "@/components/account/account-menu";
import { Avatar } from "@/components/account/avatar";
import { stickerSrc } from "@/config/avatars";
import { SITE_CONFIG } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { ACCOUNT_COPY } from "@/i18n/app/account-copy";
import { signOut } from "@/lib/auth/actions";
import { Icon } from "./icons";
import { BottomTabs, LangSwitch, SidebarLinks, type NavItem } from "./nav-links";
import { Breadcrumb, SIDEBAR_COOKIE, ShellFrame, SidebarPanel, SidebarToggle } from "./shell-frame";
import { RAIL_ACCOUNT_TRIGGER, RailAccountTrigger, StudentRail } from "./student-rail";

export interface ShellUser {
  name: string;
  email: string;
  /** Signed link to her profile photo. */
  photo: string | null;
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
  /** Student area: a frosted icon rail that opens on hover; mobile gets a floating dock. */
  playful?: boolean;
  /** Student area: label of the "My account" link at the foot of the sidebar. */
  accountLabel?: string;
  children: ReactNode;
}

const OTHER_LANGUAGE: Record<Locale, string> = { es: "العربية", ar: "Español" };
const TOGGLE_LABEL: Record<Locale, string> = { es: "Mostrar u ocultar el menú", ar: "إظهار القائمة أو إخفاؤها" };
const FOLD_HIDE = "group-data-[collapsed=true]/shell:hidden";

function Logo({ size }: { size: number }) {
  return (
    <span style={{ width: size, height: size }} className="flex shrink-0 items-center justify-center rounded-xl bg-rose-600 shadow-[inset_0_-2px_0_rgb(0_0_0/0.15)]">
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG sticker */}
      <img src={stickerSrc("tulip")} alt="" width={size * 0.62} height={size * 0.62} className="brightness-0 invert" />
    </span>
  );
}

// Layout of every private area, after the shadcn "inset sidebar" block in the brand colours:
// on desktop a foldable sidebar (brand, grouped links, the user card that opens the account
// menu) on a blush frame, and the page in a rounded panel with a header and breadcrumb.
// On mobile: a top bar with the avatar menu and a tab bar at the bottom.
export async function AppShell({ lang, area, nav, tabs, user, homeHref, accountHref, planHref, playful = false, accountLabel, children }: AppShellProps) {
  const copy = ACCOUNT_COPY[lang].menu;
  const saved = (await cookies()).get(SIDEBAR_COOKIE)?.value;
  const collapsed = saved === "1";
  // Students are already inside: no "visit the site" link for them.
  const links: AccountMenuLink[] = [
    { href: accountHref, label: copy.account },
    ...(planHref ? [{ href: planHref, label: copy.plan }] : []),
    ...(playful ? [] : [{ href: `/${lang}`, label: copy.site }]),
  ];
  const signOutForm = (
    <form action={signOut}>
      <input type="hidden" name="lang" value={lang} />
      <button type="submit" className="flex w-full items-center gap-2 py-1 text-[14px] text-rose-700 hover:underline">
        <Icon name="logout" className="h-4 w-4 rtl:-scale-x-100" />
        {copy.signOut}
      </button>
    </form>
  );

  return (
    <ShellFrame initialCollapsed={playful ? false : collapsed} backdrop={playful}>
      {playful ? (
        <>
          <StudentRail
            lang={lang}
            brand={SITE_CONFIG.brandName[lang]}
            area={area}
            homeHref={homeHref}
            items={nav}
            otherLanguage={OTHER_LANGUAGE[lang]}
            account={
              <AccountMenu
                label={copy.open}
                name={user.name}
                email={user.email}
                links={links}
                placement="up"
                triggerClassName={RAIL_ACCOUNT_TRIGGER}
                trigger={<RailAccountTrigger avatar={<Avatar name={user.name} photo={user.photo} size={40} ring />} name={user.name} label={accountLabel ?? copy.account} />}
                footer={signOutForm}
              />
            }
          />
          <div aria-hidden="true" className="hidden w-[100px] shrink-0 md:block" />
        </>
      ) : (
      <SidebarPanel className={`sticky top-0 hidden h-dvh w-64 shrink-0 flex-col px-3 py-3 transition-[width] duration-200 ease-out group-data-[collapsed=true]/shell:w-[4.5rem] md:flex motion-reduce:transition-none`}>
        <Link href={homeHref} className="flex items-center gap-2.5 rounded-xl p-1.5 hover:bg-white/60 group-data-[collapsed=true]/shell:justify-center" title={SITE_CONFIG.brandName[lang]}>
          <Logo size={34} />
          <span className={`min-w-0 ${FOLD_HIDE}`}>
            <span className="block truncate text-[14.5px] font-semibold leading-tight text-rose-900">{SITE_CONFIG.brandName[lang]}</span>
            <span className="block truncate text-[12px] text-rose-900/55">{area}</span>
          </span>
        </Link>

        <nav className="mt-6 flex-1 overflow-y-auto" aria-label={area}>
          <SidebarLinks items={nav} label={area} />
        </nav>

        {accountLabel ? (
          <div className="mb-1 border-t border-rose-950/[0.06] pt-2">
            <SidebarLinks items={[{ href: accountHref, label: accountLabel, icon: "user" }]} label={accountLabel} />
          </div>
        ) : null}
        <div className={`mb-2 space-y-0.5 ${FOLD_HIDE}`}>
          <Link href={`/${lang}`} className="flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-rose-950/60 hover:bg-white/70 hover:text-rose-800">
            <Icon name="external" className="h-4 w-4 rtl:-scale-x-100" />
            {copy.site}
          </Link>
          <div className="[&>a]:flex [&>a]:w-full [&>a]:gap-2.5 [&>a]:px-2.5 [&>a]:text-rose-950/60 [&>a:hover]:bg-white/70">
            <LangSwitch lang={lang} withIcon />
          </div>
        </div>

        <AccountMenu
          label={copy.open}
          name={user.name}
          email={user.email}
          links={links}
          placement="up"
          triggerClassName="w-full gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-white/70 group-open:bg-white group-open:shadow-sm group-data-[collapsed=true]/shell:justify-center"
          trigger={
            <>
              <Avatar name={user.name} photo={user.photo} size={34} ring />
              <span className={`min-w-0 flex-1 text-start ${FOLD_HIDE}`}>
                <span className="block truncate text-[13.5px] font-medium leading-tight text-ink">{user.name}</span>
                <span className="block truncate text-[12px] text-subtle" dir="ltr">{user.email}</span>
              </span>
              <Icon name="chevrons" className={`h-4 w-4 shrink-0 text-subtle ${FOLD_HIDE}`} />
            </>
          }
          footer={signOutForm}
        />
      </SidebarPanel>
      )}

      <div className="flex min-w-0 flex-1 flex-col md:py-2 md:pe-2">
        <div className={`flex flex-1 flex-col md:rounded-[22px] ${playful ? "md:my-1" : "md:bg-canvas md:shadow-[0_1px_3px_rgb(94_22_49/0.06)] md:ring-1 md:ring-rose-100/80"}`}>
          <header className={`sticky top-0 z-30 h-14 ${playful ? "flex md:hidden" : "flex"} shrink-0 items-center gap-2 border-b border-rose-100 bg-white/90 px-4 backdrop-blur md:rounded-t-[22px] md:px-6 ${playful ? "border-black/[0.06] bg-white/70 backdrop-blur-2xl md:mt-2 md:rounded-[22px] md:border" : "md:bg-canvas/90"}`}>
            <Link href={homeHref} className="flex min-w-0 items-center gap-2 md:hidden">
              <Logo size={30} />
              <span className="truncate text-[15px] font-semibold text-rose-900">{SITE_CONFIG.brandName[lang]}</span>
            </Link>
            <SidebarToggle label={TOGGLE_LABEL[lang]} />
            <span className="hidden h-4 w-px bg-rose-100 md:block" aria-hidden="true" />
            <div className="hidden min-w-0 md:block">
              <Breadcrumb area={area} items={nav} />
            </div>
            <div className="ms-auto flex items-center gap-2 md:hidden">
              <LangSwitch lang={lang} />
              <AccountMenu
                label={copy.open}
                name={user.name}
                email={user.email}
                links={links}
                trigger={<Avatar name={user.name} photo={user.photo} size={34} />}
                footer={signOutForm}
              />
            </div>
          </header>
          <main className="flex-1 px-4 pb-32 pt-4 md:px-8 md:pb-10 md:pt-6">{children}</main>
        </div>
      </div>
      <BottomTabs items={tabs ?? nav} dock={playful} />
    </ShellFrame>
  );
}
