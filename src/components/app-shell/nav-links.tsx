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
  /** Sidebar group title; consecutive items with the same group are listed together. */
  group?: string;
}

export function isActive(pathname: string, item: NavItem) {
  if (item.also?.some((prefix) => pathname.startsWith(prefix))) return true;
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function activeItem(pathname: string, items: readonly NavItem[]): NavItem | undefined {
  return items.find((item) => isActive(pathname, item));
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

function groupsOf(items: readonly NavItem[]): NavGroup[] {
  return items.reduce<NavGroup[]>((groups, item) => {
    const last = groups.at(-1);
    if (last && last.title === item.group) {
      return [...groups.slice(0, -1), { ...last, items: [...last.items, item] }];
    }
    return [...groups, { title: item.group, items: [item] }];
  }, []);
}

// Labels hide when the sidebar is folded to icons (data-collapsed on the shell frame).
const FOLD_HIDE = "group-data-[collapsed=true]/shell:hidden";

const ACTIVE_WHITE = "bg-white font-medium text-rose-800 shadow-[0_1px_2px_rgb(94_22_49/0.08)] ring-1 ring-rose-100";
const ACTIVE_ROSE = "bg-rose-50 font-medium text-rose-700 ring-1 ring-rose-100";

/** `onWhite`: the sidebar is a white panel, so the active item is a pale rose pill instead of a white one. */
export function SidebarLinks({ items, label, onWhite = false }: { items: readonly NavItem[]; label: string; onWhite?: boolean }) {
  const pathname = usePathname();
  return (
    <div className="space-y-5">
      {groupsOf(items).map((group, i) => (
        <div key={group.title ?? i}>
          {group.title ? (
            <p className={`mb-1.5 px-2.5 text-[11.5px] font-medium text-rose-900/45 ${FOLD_HIDE}`}>{group.title}</p>
          ) : null}
          <ul className="space-y-0.5" aria-label={group.title ?? label}>
            {group.items.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={item.label}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-9 items-center gap-2.5 rounded-xl px-2.5 text-[14px] transition-colors group-data-[collapsed=true]/shell:justify-center group-data-[collapsed=true]/shell:px-0 ${
                      active
                        ? onWhite ? ACTIVE_ROSE : ACTIVE_WHITE
                        : `text-rose-950/70 hover:text-rose-800 ${onWhite ? "hover:bg-black/[0.04]" : "hover:bg-white/70"}`
                    }`}
                  >
                    <Icon name={item.icon} className={`h-[18px] w-[18px] shrink-0 ${active ? "text-rose-600" : ""}`} />
                    <span className={`truncate ${FOLD_HIDE}`}>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

// Mobile: fixed tab bar at the bottom. Up to five tabs share the width; more scroll sideways.
// With `dock` it floats as a rounded glass dock (after Magic UI's Dock) with a pill on the active tab.
const MAX_FIXED_TABS = 5;

export function BottomTabs({ items, dock = false }: { items: readonly NavItem[]; dock?: boolean }) {
  const pathname = usePathname();
  const scroll = items.length > MAX_FIXED_TABS;
  const shell = dock
    ? "fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-[26px] bg-white/75 p-1.5 shadow-[0_12px_36px_-12px_rgb(0_0_0/0.2)] ring-1 ring-black/[0.06] backdrop-blur-2xl backdrop-saturate-150 md:hidden"
    : "fixed inset-x-0 bottom-0 z-30 border-t border-rose-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden";
  return (
    <nav className={shell}>
      <ul className={`flex ${scroll ? "overflow-x-auto [scrollbar-width:none]" : ""}`}>
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <li key={item.href} className={scroll ? "w-[19%] shrink-0" : "min-w-0 flex-1"}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 px-0.5 leading-tight transition-transform active:scale-90 motion-reduce:transition-none ${
                  dock ? "rounded-[20px] py-1.5 text-[10.5px]" : "pb-2 pt-1.5 text-[10.5px]"
                } ${active ? "font-semibold text-rose-700" : "text-subtle"} ${dock && active ? "bg-rose-50" : ""}`}
              >
                <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${active && !dock ? "bg-rose-100" : ""}`}>
                  <Icon name={item.icon} className={`transition-transform ${dock && active ? "h-[22px] w-[22px] -translate-y-px" : "h-[20px] w-[20px]"}`} />
                </span>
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
export function LangSwitch({ lang, withIcon = false }: { lang: "ar" | "es"; withIcon?: boolean }) {
  const pathname = usePathname();
  const other = lang === "ar" ? "es" : "ar";
  const href = pathname.replace(/^\/(ar|es)(?=\/|$)/, `/${other}`);
  return (
    <Link
      href={href}
      hrefLang={other}
      className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-[13px] text-muted transition-colors hover:bg-rose-50 hover:text-rose-800"
    >
      {withIcon ? <Icon name="language" className="h-4 w-4" /> : null}
      {other === "ar" ? "العربية" : "Español"}
    </Link>
  );
}
