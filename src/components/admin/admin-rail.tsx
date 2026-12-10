"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/account/avatar";
import type { Locale } from "@/i18n/config";
import { signOut } from "@/lib/auth/actions";
import { Glyph, type GlyphName } from "./overview/shared";
import s from "./rail.module.css";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: GlyphName;
  /** Match only this exact path (the overview). */
  exact?: boolean;
}

export interface AdminRailLabels {
  brand: string;
  area: string;
  account: string;
  site: string;
  signOut: string;
  menuOpen: string;
  menuClose: string;
}

interface AdminRailProps {
  lang: Locale;
  nav: readonly AdminNavItem[];
  user: { name: string; email: string; photo: string | null };
  homeHref: string;
  accountHref: string;
  labels: AdminRailLabels;
}

const EYE_REACH_PX = 2.5;
const EYE_FALLOFF_PX = 160;

function isActive(pathname: string, item: AdminNavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** Black robot face whose eyes follow the mouse (still when motion is reduced). */
function RobotLogo() {
  const eyes = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: MouseEvent) => {
      const el = eyes.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      const f = Math.min(1, dist / EYE_FALLOFF_PX) * EYE_REACH_PX;
      el.style.transform = `translate(${((dx / dist) * f).toFixed(1)}px, ${((dy / dist) * f).toFixed(1)}px)`;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
  return (
    <span className={s.logo} aria-hidden="true">
      <span className={s.face}>
        <span className={s.blush} style={{ insetInlineStart: 3 }} />
        <span className={s.blush} style={{ insetInlineEnd: 3 }} />
        <span className={s.mouth}>ω</span>
        <span ref={eyes} className={s.eyes}>
          <span className={s.eye} />
          <span className={s.eye} />
        </span>
      </span>
    </span>
  );
}

function Brand({ labels, href }: { labels: AdminRailLabels; href: string }) {
  return (
    <Link href={href} className={s.brand} title={labels.brand}>
      <RobotLogo />
      <span className={`${s.label} flex flex-col leading-tight`}>
        <span className="text-[14px] font-semibold text-ink">{labels.brand}</span>
        <span className="text-[12px] text-muted">{labels.area}</span>
      </span>
    </Link>
  );
}

/** Links shared by the desktop rail and the mobile sheet. */
function RailLinks({ lang, nav, user, accountHref, labels, onNavigate }: AdminRailProps & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const other: Locale = lang === "ar" ? "es" : "ar";
  const switchHref = pathname.replace(/^\/(ar|es)(?=\/|$)/, `/${other}`);
  return (
    <>
      <nav aria-label={labels.area} className="flex flex-col gap-1.5">
        {nav.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              title={item.label}
              className={`${s.item} ${active ? s.active : ""}`}
            >
              <Glyph name={item.icon} size={24} />
              <span className={s.label}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <span className={s.divider} aria-hidden="true" />
      <Link href={`/${lang}`} onClick={onNavigate} title={labels.site} className={`${s.item} ${s.small}`}>
        <Glyph name="external" size={22} className="rtl:-scale-x-100" />
        <span className={s.label}>{labels.site}</span>
      </Link>
      <Link href={switchHref} hrefLang={other} onClick={onNavigate} title={other === "ar" ? "العربية" : "Español"} className={`${s.item} ${s.small}`}>
        <Glyph name="language" size={22} />
        <span className={s.label} lang={other}>{other === "ar" ? "العربية" : "Español"}</span>
      </Link>
      <form action={signOut}>
        <input type="hidden" name="lang" value={lang} />
        <button type="submit" title={labels.signOut} className={`${s.item} ${s.small}`}>
          <Glyph name="logout" size={22} className="rtl:-scale-x-100" />
          <span className={s.label}>{labels.signOut}</span>
        </button>
      </form>
      <Link href={accountHref} onClick={onNavigate} title={labels.account} className={`${s.item} mt-1 !h-11 !px-0.5`}>
        <span className="rounded-full border-2 border-white">
          <Avatar name={user.name} photo={user.photo} size={36} />
        </span>
        <span className={`${s.label} flex min-w-0 flex-col leading-tight`}>
          <span className="truncate text-[13px] font-semibold text-ink">{user.name}</span>
          {user.name !== user.email ? <span className="truncate text-[11.5px] text-muted" dir="ltr">{user.email}</span> : null}
        </span>
      </Link>
    </>
  );
}

/**
 * Admin navigation from the Admin V1 design. Desktop: floating glass rail of icons that
 * opens on hover (or keyboard focus). Mobile: glass top bar with a menu button that opens
 * the same links in a sheet, so everything works by tap.
 */
export function AdminRail(props: AdminRailProps) {
  const { labels, homeHref } = props;
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <aside className={`admin-rail ${s.rail} ${s.glass}`}>
        <Brand labels={labels} href={homeHref} />
        <div className={s.scroll}>
          <RailLinks {...props} />
        </div>
      </aside>

      <div className={`${s.topbar} ${s.glass}`}>
        <Brand labels={labels} href={homeHref} />
        <span className="flex-1" />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="admin-sheet"
          aria-label={open ? labels.menuClose : labels.menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[rgb(217_58_111/0.14)] text-[#C72E63]"
        >
          <Glyph name={open ? "close" : "menu"} size={22} />
        </button>
      </div>
      {open ? (
        <>
          <button type="button" aria-label={labels.menuClose} className={`${s.scrim} md:hidden`} onClick={close} />
          <div id="admin-sheet" className={`${s.sheet} ${s.glass} md:hidden`}>
            <RailLinks {...props} onNavigate={close} />
          </div>
        </>
      ) : null}
    </>
  );
}
