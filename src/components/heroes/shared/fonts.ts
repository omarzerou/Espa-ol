// Fonts used by the hero variations (/[lang]/heroes/*). Self-hosted by next/font at build time.
// Arabic always uses Noto Naskh Arabic (chosen by the client). The CSS variable names stay the same so
// every component that asks for "plex-arabic" or "amiri" gets it. Latin headings use Plus Jakarta Sans.
import {
  Caveat,
  IBM_Plex_Mono,
  Instrument_Serif,
  Inter,
  Noto_Naskh_Arabic,
  Plus_Jakarta_Sans,
} from "next/font/google";

export const plexArabic = Noto_Naskh_Arabic({
  variable: "--font-plex-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// The big Arabic word in the hero uses the same Arabic font.
export const amiri = Noto_Naskh_Arabic({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "600", "700"],
  display: "swap",
});

// Professional sans for every big Latin heading (the word "Español" keeps Instrument Serif).
export const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  adjustFontFallback: false,
});

// Latin fonts get no size-adjusted local fallback (Arial / Times): those fallbacks contain Arabic
// glyphs and would catch Arabic text before it reaches the Arabic font further down the font stack.
export const inter = Inter({
  variable: "--font-inter",
  adjustFontFallback: false,
  subsets: ["latin"],
  display: "swap",
});

export const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  adjustFontFallback: false,
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  adjustFontFallback: false,
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const caveat = Caveat({
  variable: "--font-caveat",
  adjustFontFallback: false,
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

// All CSS variables at once: put this on the variation's root element.
export const HERO_FONT_VARIABLES = [
  plexArabic,
  amiri,
  jakarta,
  inter,
  instrumentSerif,
  plexMono,
  caveat,
]
  .map((font) => font.variable)
  .join(" ");
