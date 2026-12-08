// Small pieces shared by the "How it works" variations.
import Link from "next/link";
import { stickerSrc, type StickerName } from "@/components/heroes/sticker-type/stickers";
import type { Locale } from "@/i18n/config";
import styles from "./how.module.css";

interface StickerProps {
  name: StickerName;
  size: number;
  className?: string;
  style?: React.CSSProperties;
}

/** Decorative emoji sticker (Fluent-style SVG from /public/stickers). */
export function Sticker({ name, size, className = "", style }: StickerProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny static SVGs, no optimisation needed
    <img
      src={stickerSrc(name)}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      draggable={false}
      className={`${styles.sticker} ${className}`}
      style={style}
    />
  );
}

export function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" className={className}>
      <path d="M3 8h10m0 0L9 4m4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function RegisterCta({ lang, label, className = "" }: { lang: Locale; label: string; className?: string }) {
  return (
    <Link href={`/${lang}/register`} className={`${styles.cta} ${className}`}>
      {label}
      <ArrowIcon className={styles.ctaArrow} />
    </Link>
  );
}
