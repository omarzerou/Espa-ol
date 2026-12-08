"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icons";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Match only this exact path (for the section's home). */
  exact?: boolean;
  /** Other path prefixes that also belong to this item. */
  also?: readonly string[];
}

function isActive(pathname: string, item: NavItem) {
  if (item.also?.some((prefix) => pathname.startsWith(prefix))) return true;
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function SidebarLinks({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const active = isActive(pathname, item);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[14.5px] transition-colors ${
                active ? "bg-rose-50 font-medium text-rose-800" : "text-muted hover:bg-rose-50/60 hover:text-rose-800"
              }`}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Mobile: fixed tab bar at the bottom. Up to five tabs share the width; more scroll sideways.
const MAX_FIXED_TABS = 5;

export function BottomTabs({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  const scroll = items.length > MAX_FIXED_TABS;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-rose-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className={`flex ${scroll ? "overflow-x-auto [scrollbar-width:none]" : ""}`}>
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <li key={item.href} className={scroll ? "w-[19%] shrink-0" : "min-w-0 flex-1"}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 px-0.5 py-2 text-[10.5px] leading-tight ${active ? "text-rose-700" : "text-subtle"}`}
              >
                <Icon name={item.icon} className="h-[22px] w-[22px]" />
                <span className="w-full truncate text-center">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// Switches language while staying on the same page.
export function LangSwitch({ lang }: { lang: "ar" | "es" }) {
  const pathname = usePathname();
  const other = lang === "ar" ? "es" : "ar";
  const href = pathname.replace(/^\/(ar|es)(?=\/|$)/, `/${other}`);
  return (
    <Link href={href} hrefLang={other} className="text-[12.5px] text-subtle hover:text-rose-700">
      {other === "ar" ? "العربية" : "Español"}
    </Link>
  );
}
