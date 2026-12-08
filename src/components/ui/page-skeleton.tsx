// Placeholder while a page loads: a header bar and two soft cards, so nothing jumps.
export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-xl space-y-4 py-4 motion-safe:animate-pulse" aria-busy="true">
      <div className="h-28 rounded-[32px] bg-white/80 ring-1 ring-rose-100" />
      <div className="h-40 rounded-[28px] bg-white/70 ring-1 ring-rose-100" />
      <div className="h-40 rounded-[28px] bg-white/60 ring-1 ring-rose-100" />
    </div>
  );
}
