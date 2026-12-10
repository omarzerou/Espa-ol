"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountMenu, type AccountMenuLink } from "@/components/account/account-menu";
import { Avatar } from "@/components/account/avatar";
import { Icon } from "@/components/app-shell/icons";
import { LangSwitch, activeItem, type NavItem } from "@/components/app-shell/nav-links";
import styles from "./teacher.module.css";

export interface RailUser {
  name: string;
  email: string;
  photo: string | null;
  role: string;
}

interface TeacherRailProps {
  lang: "ar" | "es";
  brand: string;
  panel: string;
  homeHref: string;
  items: readonly NavItem[];
  user: RailUser;
  menuLabel: string;
  menuLinks: readonly AccountMenuLink[];
  /** Sign-out form (server action) shown at the bottom of the account menu. */
  signOut: ReactNode;
}

const EYE_REACH = 2.5;

/** The rail's mascot: two eyes that follow the pointer and smile on hover. */
export function LogoFace({ size = 40 }: { size?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (event: PointerEvent) => {
      const box = ref.current?.getBoundingClientRect();
      if (!box) return;
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, dist / 160) * EYE_REACH;
      setLook({ x: Math.round((dx / dist) * reach * 10) / 10, y: Math.round((dy / dist) * reach * 10) / 10 });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <span ref={ref} className={styles.logo} style={{ width: size, height: size }} aria-hidden="true">
      <span className={styles.face}>
        <span className={styles.blush} style={{ insetInlineStart: 3 }} />
        <span className={styles.blush} style={{ insetInlineEnd: 3 }} />
        <span className={styles.mouth}>ω</span>
        <span className={styles.eyes} style={{ transform: `translate(${look.x}px, ${look.y}px)` }}>
          <span className={styles.eye} />
          <span className={styles.eye} />
        </span>
      </span>
    </span>
  );
}

// Desktop rail of the teacher panel: 64px of icons that opens to 232px on hover or keyboard focus.
export function TeacherRail({ lang, brand, panel, homeHref, items, user, menuLabel, menuLinks, signOut }: TeacherRailProps) {
  const pathname = usePathname();
  const current = activeItem(pathname, items);

  return (
    <aside className={`${styles.rail} ${styles.glass} backdrop-blur-[26px] backdrop-saturate-[1.7]`} aria-label={panel}>
      <Link href={homeHref} className={styles.brand} title={brand}>
        <LogoFace />
        <span className={`${styles.label} flex flex-col leading-tight`}>
          <span className="text-[14px] font-semibold">{brand}</span>
          <span className="text-[12px] text-[#6e6e73]">{panel}</span>
        </span>
      </Link>

      <nav className="flex flex-col gap-1.5">
        {items.map((item) => {
          const active = current?.href === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              title={item.label}
              className={`${styles.item} ${active ? styles.itemActive : ""}`}
            >
              <Icon name={item.icon} className="h-6 w-6" />
              <span className={styles.label}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className={styles.railFoot}>
        <div className={`${styles.label} [&>a]:w-full`}>
          <LangSwitch lang={lang} withIcon />
        </div>
        <AccountMenu
          label={menuLabel}
          name={user.name}
          email={user.email}
          links={menuLinks}
          placement="up"
          triggerClassName="flex h-10 w-full items-center gap-3 rounded-full"
          trigger={
            <>
              <Avatar name={user.name} photo={user.photo} size={40} className="border-2 border-white" />
              <span className={`${styles.label} flex min-w-0 flex-col text-start leading-tight`}>
                <span className="truncate text-[13px] font-semibold">{user.name}</span>
                <span className="text-[11px] text-[#6e6e73]">{user.role}</span>
              </span>
            </>
          }
          footer={signOut}
        />
      </div>
    </aside>
  );
}
