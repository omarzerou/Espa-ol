import { initialsOf } from "@/config/avatars";

interface AvatarProps {
  name: string;
  /** Signed link to her profile photo, when she uploaded one. */
  photo?: string | null;
  size?: number;
  /** Rose ring around the picture. */
  ring?: boolean;
  className?: string;
}

// Round avatar: her photo, or her initials on a soft pink disc. Stickers are retired.
export function Avatar({ name, photo, size = 36, ring = false, className = "" }: AvatarProps) {
  const style = { width: size, height: size };
  const ringClass = ring ? "ring-2 ring-rose-400 ring-offset-2 ring-offset-white" : "";
  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- short-lived signed link, not optimisable
      <img src={photo} alt="" width={size} height={size} style={style} className={`shrink-0 rounded-full object-cover ${ringClass} ${className}`} />
    );
  }
  return (
    <span
      style={{ ...style, fontSize: size * 0.38 }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-100 to-rose-200 font-semibold text-rose-800 ${ringClass} ${className}`}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}
