"use client";

import type { Locale } from "@/i18n/config";
import { LocaleToggle } from "@/components/heroes/shared/locale-toggle";
import { GlobeIcon } from "./icons";

// Client wrapper: the toggle's render-prop (a function) cannot cross the server/client boundary.
export function HeaderLocaleLink({ lang, className }: { lang: Locale; className: string }) {
  return (
    <LocaleToggle current={lang} className={className}>
      {(label) => (
        <>
          <GlobeIcon className="size-4" />
          <span>{label}</span>
        </>
      )}
    </LocaleToggle>
  );
}
