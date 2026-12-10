"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";
import { isActive, type NavItem } from "./nav-links";
import s from "./student-rail.module.css";

// Desktop sidebar of the student area, after the "Menú abierto" design: a frosted rail of
// icons that opens over the page while the pointer is on it (or keyboard focus is inside),
// then folds back. On mobile it is hidden and the floating dock takes over.

const STAGGER_S = 0.05;
const FIRST_DELAY_S = 0.04;
const EYE_RANGE_PX = 2.5;
const EYE_FALLOFF_PX = 160;

interface StudentRailProps {
  lang: "ar" | "es";
  brand: string;
  area: string;
  homeHref: string;
  items: readonly NavItem[];
  /** Language switch label, e.g. "العربية". */
  otherLanguage: string;
  /** Account menu, already built (its trigger shows the avatar, name and "My account"). */
  account: ReactNode;
}

const delay = (i: number): CSSProperties => ({ ["--delay" as string]: `${FIRST_DELAY_S + i * STAGGER_S}s` });

export function StudentRail({ lang, brand, area, homeHref, items, otherLanguage, account }: StudentRailProps) {
  const pathname = usePathname();
  const other = lang === "ar" ? "es" : "ar";
  const switchHref = pathname.replace(/^\/(ar|es)(?=\/|$)/, `/${other}`);

  return (
    <aside className={`${s.rail} hidden md:flex`} aria-label={area}>
      <Link href={homeHref} className={`${s.item} ${s.brand} mb-2.5 !h-10 !px-0 hover:!bg-transparent`} title={brand}>
        <Mascot />
        <span className={`${s.label} flex flex-col leading-tight`} style={delay(0)}>
          <span className="text-[14px] font-semibold text-[#1d1d1f]">{brand}</span>
          <span className="text-[12px] font-normal text-[#6e6e73]">{area}</span>
        </span>
      </Link>

      <nav className="flex flex-col gap-1.5" aria-label={area}>
        {items.map((item, i) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              aria-current={active ? "page" : undefined}
              className={`${s.item} ${s.nudge} ${active ? s.active : ""}`}
              style={delay(i)}
            >
              <Icon name={item.icon} className={`${s.icon} h-6 w-6`} />
              <span className={s.label}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex-1" />

      <Link href={switchHref} hrefLang={other} title={otherLanguage} className={`${s.item} ${s.nudge}`} style={delay(items.length)}>
        <Icon name="language" className={`${s.icon} h-6 w-6`} />
        <span className={s.label} lang={other}>{otherLanguage}</span>
      </Link>
      {account}
    </aside>
  );
}

/** Account trigger content: avatar, name and "My account" (the labels fade in with the rest). */
export function RailAccountTrigger({ avatar, name, label }: { avatar: ReactNode; name: string; label: string }) {
  return (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center">{avatar}</span>
      <span className={`${s.label} flex min-w-0 flex-col text-start leading-tight`} style={delay(8)}>
        <span className="truncate text-[13px] font-semibold text-[#1d1d1f]">{name}</span>
        <span className="text-[11px] font-normal text-[#6e6e73]">{label}</span>
      </span>
    </>
  );
}

/** Class for the account menu trigger so it lines up with the other rows. */
export const RAIL_ACCOUNT_TRIGGER = `${s.item} !h-10 !gap-3 !px-0 hover:!bg-transparent`;

/** The brand face: its eyes follow the pointer (not with reduced motion) and blink. */
function Mascot() {
  const eyes = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = eyes.current;
        if (!el) return;
        const box = el.getBoundingClientRect();
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, dist / EYE_FALLOFF_PX) * EYE_RANGE_PX;
        el.style.transform = `translate(${((dx / dist) * reach).toFixed(1)}px, ${((dy / dist) * reach).toFixed(1)}px)`;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <span className={s.logo} aria-hidden="true">
      <span className={s.face}>
        <span className={s.blush} style={{ left: 3 }} />
        <span className={s.blush} style={{ right: 3 }} />
        <span className={s.mouth}>ω</span>
        <span ref={eyes} className={s.eyes}>
          <span className={s.eye} />
          <span className={s.eye} />
        </span>
      </span>
    </span>
  );
}
