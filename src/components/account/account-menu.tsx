"use client";
import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";

export interface AccountMenuLink {
  href: string;
  label: string;
}

interface AccountMenuProps {
  label: string;
  trigger: ReactNode;
  name: string;
  email: string;
  links: readonly AccountMenuLink[];
  /** The sign-out form (a server action), rendered at the bottom. */
  footer: ReactNode;
}

// Avatar button that opens a small menu. Built on <details> so it works before hydration;
// the script only closes it on outside click, Escape or navigation.
export function AccountMenu({ label, trigger, name, email, links, footer }: AccountMenuProps) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (event: Event) => {
      const el = ref.current;
      if (!el?.open) return;
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !el.contains(event.target as Node)) {
        el.open = false;
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details ref={ref} className="group relative">
      <summary
        aria-label={label}
        className="flex cursor-pointer list-none items-center rounded-full p-0.5 ring-2 ring-transparent transition hover:ring-rose-200 group-open:ring-rose-300 [&::-webkit-details-marker]:hidden"
      >
        {trigger}
      </summary>
      <div className="absolute end-0 z-40 mt-2 w-64 overflow-hidden rounded-2xl bg-white shadow-[0_12px_40px_-12px_rgba(94,22,49,0.35)] ring-1 ring-rose-100">
        <div className="border-b border-rose-100 px-4 py-3">
          <p className="truncate text-[14px] font-semibold text-ink">{name}</p>
          <p className="truncate text-[12.5px] text-subtle" dir="ltr">{email}</p>
        </div>
        <ul className="py-1.5">
          {links.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => ref.current?.removeAttribute("open")}
                className="block px-4 py-2.5 text-[14px] text-muted hover:bg-rose-50 hover:text-rose-800"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="border-t border-rose-100 px-4 py-2.5">{footer}</div>
      </div>
    </details>
  );
}
