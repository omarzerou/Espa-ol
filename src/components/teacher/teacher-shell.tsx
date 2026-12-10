import type { ReactNode } from "react";
import Link from "next/link";
import { AccountMenu, type AccountMenuLink } from "@/components/account/account-menu";
import { Avatar } from "@/components/account/avatar";
import { Icon } from "@/components/app-shell/icons";
import { BottomTabs, LangSwitch, type NavItem } from "@/components/app-shell/nav-links";
import { SITE_CONFIG } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { ACCOUNT_COPY } from "@/i18n/app/account-copy";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import { signOut } from "@/lib/auth/actions";
import { LogoFace, TeacherRail, type RailUser } from "./teacher-rail";
import styles from "./teacher.module.css";

interface TeacherShellProps {
  lang: Locale;
  user: Omit<RailUser, "role">;
  children: ReactNode;
}

export function teacherNav(lang: Locale): NavItem[] {
  const copy = TEACHER_COPY[lang].nav;
  const base = `/${lang}/teacher`;
  return [
    { href: base, label: copy.home, icon: "home", exact: true },
    { href: `${base}/live`, label: copy.classes, icon: "live" },
    { href: `${base}/students`, label: copy.students, icon: "users" },
    { href: `${base}/account`, label: copy.account, icon: "user" },
  ];
}

// Frame of the teacher panel ("Profesor V1"): pastel backdrop, glass rail on desktop,
// a glass top bar plus the floating tab dock on mobile.
export function TeacherShell({ lang, user, children }: TeacherShellProps) {
  const copy = TEACHER_COPY[lang];
  const menu = ACCOUNT_COPY[lang].menu;
  const brand = SITE_CONFIG.brandName[lang];
  const nav = teacherNav(lang);
  const homeHref = `/${lang}/teacher`;
  const links: AccountMenuLink[] = [
    { href: `${homeHref}/account`, label: menu.account },
    { href: `/${lang}`, label: menu.site },
  ];
  const signOutForm = (
    <form action={signOut}>
      <input type="hidden" name="lang" value={lang} />
      <button type="submit" className="flex w-full items-center gap-2 py-1 text-[14px] text-rose-700 hover:underline">
        <Icon name="logout" className="h-4 w-4 rtl:-scale-x-100" />
        {menu.signOut}
      </button>
    </form>
  );

  return (
    <div className={styles.page}>
      <div aria-hidden="true" className={`${styles.blob} ${styles.blobPink}`} />
      <div aria-hidden="true" className={`${styles.blob} ${styles.blobLilac}`} />
      <div aria-hidden="true" className={`${styles.blob} ${styles.blobPeach}`} />

      <TeacherRail
        lang={lang}
        brand={brand}
        panel={copy.panel}
        homeHref={homeHref}
        items={nav}
        user={{ ...user, role: copy.dashboard.role }}
        menuLabel={menu.open}
        menuLinks={links}
        signOut={signOutForm}
      />

      <header className={`${styles.topbar} ${styles.glass} backdrop-blur-[26px] backdrop-saturate-[1.7]`}>
        <Link href={homeHref} className={`${styles.brand} !mb-0 min-w-0 !gap-2.5`}>
          <LogoFace size={36} />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-[14px] font-semibold">{brand}</span>
            <span className="truncate text-[11.5px] text-[#6e6e73]">{copy.panel}</span>
          </span>
        </Link>
        <div className="ms-auto flex items-center gap-1.5">
          <LangSwitch lang={lang} />
          <AccountMenu
            label={menu.open}
            name={user.name}
            email={user.email}
            links={links}
            trigger={<Avatar name={user.name} photo={user.photo} size={34} />}
            footer={signOutForm}
          />
        </div>
      </header>

      <main className={styles.main}>{children}</main>
      <BottomTabs items={nav} dock />
    </div>
  );
}
