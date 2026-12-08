// Fonts used by the hero variations (/[lang]/heroes/*). Self-hosted by next/font at build time.
// Arabic always uses IBM Plex Sans Arabic: clean, neutral and designed to sit next to Latin grotesks.
import { Caveat, IBM_Plex_Mono, IBM_Plex_Sans_Arabic, Instrument_Serif, Inter } from "next/font/google";

export const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex-arabic",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

// All CSS variables at once: put this on the variation's root element.
export const HERO_FONT_VARIABLES = [plexArabic, inter, instrumentSerif, plexMono, caveat]
  .map((font) => font.variable)
  .join(" ");
