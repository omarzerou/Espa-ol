import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import type { PrioritizeCopy } from "./copy";
import { BrandMark } from "./icons";
import styles from "./prioritize.module.css";

const TILE_MARK_SIZE = 40;
const STAGGER_MS = 80;

const delay = (step: number) => ({ "--d": `${step * STAGGER_MS}ms` }) as CSSProperties;

export function HeroCopy({ lang, copy }: { lang: Locale; copy: PrioritizeCopy }) {
  const isArabic = lang === "ar";

  return (
    <div className="relative z-10 flex flex-col items-center px-6 text-center">
      <div
        className={`${styles.rise} grid size-[72px] place-items-center rounded-[20px] border border-line bg-white shadow-[0_1px_2px_rgb(84_32_56/0.05),0_8px_20px_-8px_rgb(84_32_56/0.14),inset_0_-1px_0_rgb(31_26_29/0.03)]`}
        style={delay(0)}
      >
        <BrandMark size={TILE_MARK_SIZE} />
      </div>

      <h1
        className={`mt-8 font-semibold text-balance ${styles.headline} ${isArabic ? styles.headlineArabic : styles.headlineLatin}`}
      >
        <span className={`${styles.rise} block text-ink`} style={delay(1)}>
          {copy.headline[0]}
        </span>
        <span className={`${styles.rise} block text-rose-500`} style={delay(2)}>
          {copy.headline[1]}
        </span>
      </h1>

      <p
        className={`${styles.rise} mt-5 text-[18px] text-muted ${isArabic ? "leading-[1.7]" : "leading-normal tracking-[-0.005em]"}`}
        style={delay(3)}
      >
        {copy.subtitle}
      </p>

      <div className={`${styles.rise} mt-8`} style={delay(4)}>
        <Link
          href={`/${lang}/register`}
          className="inline-flex h-12 items-center rounded-xl bg-rose-600 px-7 text-[15.5px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(142_29_72/0.3),0_10px_24px_-10px_rgb(214_51_108/0.6)] transition-[translate,background-color,box-shadow] duration-200 ease-out hover:-translate-y-px hover:bg-rose-700 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(142_29_72/0.3),0_14px_28px_-10px_rgb(214_51_108/0.7)] active:translate-y-0 active:scale-[0.98] active:shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_1px_2px_rgb(142_29_72/0.35)]"
        >
          {copy.cta}
        </Link>
      </div>
    </div>
  );
}
