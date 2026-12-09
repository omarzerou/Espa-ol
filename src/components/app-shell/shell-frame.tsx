"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";
import { activeItem, type NavItem } from "./nav-links";

// Frame of the private areas, after the "inset sidebar" pattern: the sidebar sits on a blush
// background and the page lives in a rounded panel beside it. On desktop the sidebar folds to
// icons (button or Ctrl/Cmd+B); the choice is kept in a cookie so the server renders it right.

export const SIDEBAR_COOKIE = "sidebar_collapsed";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

interface ShellState {
  collapsed: boolean;
  toggle: () => void;
  /** Folded sidebar that opens over the page while the pointer is on it (student area). */
  hoverExpand: boolean;
  peek: boolean;
  setPeek: (value: boolean) => void;
}

const ShellContext = createContext<ShellState>({ collapsed: false, toggle: () => {}, hoverExpand: false, peek: false, setPeek: () => {} });

interface ShellFrameProps {
  initialCollapsed: boolean;
  hoverExpand?: boolean;
  /** Soft rose gradient behind the panels, so frosted glass has something to blur. */
  backdrop?: boolean;
  children: ReactNode;
}

export function ShellFrame({ initialCollapsed, hoverExpand = false, backdrop = false, children }: ShellFrameProps) {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [peek, setPeek] = useState(false);
  const toggle = useCallback(() => {
    setCollapsed((prev) => {
      document.cookie = `${SIDEBAR_COOKIE}=${prev ? "0" : "1"}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
      return !prev;
    });
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "b" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  return (
    <ShellContext.Provider value={{ collapsed, toggle, hoverExpand, peek, setPeek }}>
      <div data-collapsed={collapsed && !peek} className={`group/shell relative isolate flex min-h-dvh flex-1 text-ink ${backdrop ? "bg-[#fbf0f4]" : "bg-canvas md:bg-shell"}`}>
        {backdrop ? <GlassBackdrop /> : null}
        {children}
      </div>
    </ShellContext.Provider>
  );
}

/** Soft rose and lilac blobs fixed behind the student area, so the frosted panels show. */
function GlassBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <span className="absolute -start-[10%] -top-[15%] size-[55vmax] rounded-full bg-[#ff9ebd] opacity-60 blur-[90px]" />
      <span className="absolute -end-[15%] top-[5%] size-[45vmax] rounded-full bg-[#d9b8ff] opacity-55 blur-[90px]" />
      <span className="absolute -bottom-[20%] start-[25%] size-[50vmax] rounded-full bg-[#ffc9a8] opacity-55 blur-[100px]" />
      <span className="absolute bottom-[10%] -end-[5%] size-[30vmax] rounded-full bg-[#ff7aa8] opacity-35 blur-[90px]" />
    </div>
  );
}

/** The desktop sidebar. In hover mode a folded sidebar slides open over the page (a spacer keeps
 *  the page still) and folds again when the pointer leaves, like Aceternity's animated sidebar. */
export function SidebarPanel({ className, children }: { className: string; children: ReactNode }) {
  const { collapsed, hoverExpand, peek, setPeek } = useContext(ShellContext);
  const floating = hoverExpand && collapsed && peek;
  const handlers = hoverExpand && collapsed ? { onMouseEnter: () => setPeek(true), onMouseLeave: () => setPeek(false) } : {};
  return (
    <>
      {floating ? <div aria-hidden="true" className="hidden w-[4.5rem] shrink-0 md:block" /> : null}
      <aside
        {...handlers}
        className={`${className} ${floating ? "md:fixed md:inset-y-0 md:start-0 md:z-40 md:bg-shell md:shadow-[8px_0_40px_-12px_rgb(94_22_49/0.25)]" : ""}`}
      >
        {children}
      </aside>
    </>
  );
}

export function SidebarToggle({ label }: { label: string }) {
  const { collapsed, toggle } = useContext(ShellContext);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-expanded={!collapsed}
      title={`${label} (Ctrl+B)`}
      className="hidden size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-rose-50 hover:text-rose-800 md:inline-flex"
    >
      <Icon name="panel" className="h-[18px] w-[18px] rtl:-scale-x-100" />
    </button>
  );
}

/** "Area › Current section" for the panel header. */
export function Breadcrumb({ area, items }: { area: string; items: readonly NavItem[] }) {
  const pathname = usePathname();
  const current = activeItem(pathname, items);
  return (
    <nav aria-label="breadcrumb" className="flex min-w-0 items-center gap-2 text-[14px]">
      <span className="hidden truncate text-subtle sm:inline">{area}</span>
      {current ? (
        <>
          <span className="hidden text-rose-200 sm:inline" aria-hidden="true">›</span>
          <span className="truncate font-medium text-ink" aria-current="page">{current.label}</span>
        </>
      ) : null}
    </nav>
  );
}
