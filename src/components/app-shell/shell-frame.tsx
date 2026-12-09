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

const ShellContext = createContext<{ collapsed: boolean; toggle: () => void }>({ collapsed: false, toggle: () => {} });

export function ShellFrame({ initialCollapsed, children }: { initialCollapsed: boolean; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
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
    <ShellContext.Provider value={{ collapsed, toggle }}>
      <div data-collapsed={collapsed} className="group/shell flex min-h-dvh flex-1 bg-canvas text-ink md:bg-shell">
        {children}
      </div>
    </ShellContext.Provider>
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
