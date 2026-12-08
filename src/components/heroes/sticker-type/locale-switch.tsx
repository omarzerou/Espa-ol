"use client";

import { LocaleToggle } from "@/components/heroes/shared/locale-toggle";
import type { Locale } from "@/i18n/config";

// Client wrapper: LocaleToggle's render-prop children cannot cross the server/client boundary.
export function LocaleSwitch({
  current,
  label,
  className,
}: {
  current: Locale;
  label: string;
  className: string;
}) {
  return (
    <LocaleToggle current={current} className={className}>
      {() => label}
    </LocaleToggle>
  );
}
