import type { ReactNode } from "react";
import { HeroHeader } from "@/components/heroes/sticker-type/hero-header";
import { HERO_FONT_VARIABLES } from "@/components/heroes/shared/fonts";
import base from "@/components/sections/how-it-works/how.module.css";
import type { Locale } from "@/i18n/config";

interface AuthShellProps {
  lang: Locale;
  eyebrow: string;
  title: string;
  intro?: string;
  children: ReactNode;
  footer?: ReactNode;
}

// Frame shared by login, register and password pages: site header, one centred card.
export function AuthShell({ lang, eyebrow, title, intro, children, footer }: AuthShellProps) {
  return (
    <div className={`${HERO_FONT_VARIABLES} flex min-h-full flex-1 flex-col bg-canvas`}>
      <HeroHeader lang={lang} />
      <main className={`${base.root} flex flex-1 items-center justify-center bg-[#fdf1f5] px-4 py-12 md:py-16`}>
        <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-[0_30px_60px_-36px_rgba(94,22,49,0.35)] ring-1 ring-rose-100 md:p-9">
          <p className={`${base.mono} text-rose-600`}>{eyebrow}</p>
          <h1 className={`${base.display} mt-3 text-[34px] leading-tight md:text-[40px]`}>{title}</h1>
          {intro ? <p className="mt-3 text-[15px] leading-relaxed text-muted">{intro}</p> : null}
          {children}
          {footer ? (
            <div className="mt-6 border-t border-rose-100 pt-5 text-center text-[14px] text-muted">{footer}</div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
