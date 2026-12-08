import { initialsOf, isAvatar, stickerSrc } from "@/config/avatars";

interface AvatarProps {
  name: string;
  avatar: string | null;
  size?: number;
  className?: string;
}

// Round avatar: the chosen sticker, or the initials on a soft pink disc.
export function Avatar({ name, avatar, size = 36, className = "" }: AvatarProps) {
  const style = { width: size, height: size };
  if (isAvatar(avatar)) {
    return (
      <span style={style} className={`inline-flex shrink-0 items-center justify-center rounded-full bg-rose-50 ring-1 ring-rose-100 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG sticker */}
        <img src={stickerSrc(avatar)} alt="" width={size * 0.66} height={size * 0.66} />
      </span>
    );
  }
  return (
    <span
      style={{ ...style, fontSize: size * 0.38 }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-rose-100 font-semibold text-rose-800 ${className}`}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}
