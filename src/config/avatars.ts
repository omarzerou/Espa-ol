// Stickers a user can pick as avatar (files in /public/stickers).
export const AVATARS = [
  "rose",
  "tulip",
  "hibiscus",
  "cherry-blossom",
  "sun",
  "glowing-star",
  "croissant",
  "teapot",
  "lemon",
  "olive",
  "guitar",
  "folding-hand-fan",
  "woman-dancing",
  "headphone",
  "ribbon",
  "bouquet",
] as const;

export type AvatarName = (typeof AVATARS)[number];

export function isAvatar(value: string | null | undefined): value is AvatarName {
  return !!value && (AVATARS as readonly string[]).includes(value);
}

export function stickerSrc(name: string): string {
  return `/stickers/${name}.svg`;
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}
