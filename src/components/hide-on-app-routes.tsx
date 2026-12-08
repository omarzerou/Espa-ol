"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

const APP_ROUTES = /^\/(ar|es)\/(app|admin|teacher)(\/|$)/;

// Hides marketing-only widgets (like the floating WhatsApp button) inside the private areas.
export function HideOnAppRoutes({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return APP_ROUTES.test(pathname) ? null : <>{children}</>;
}
