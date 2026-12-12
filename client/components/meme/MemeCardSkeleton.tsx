const ASPECT = ["aspect-square", "aspect-[4/5]", "aspect-[4/3]"] as const;

/** Placeholder card while the feed loads. `variant` varies the image height for a natural masonry. */
export function MemeCardSkeleton({ variant = 0 }: { variant?: number }) {
  return (
    <div aria-hidden className="overflow-hidden rounded-lg bg-surface ring-1 ring-line">
      <div className={`bg-surface-2 motion-safe:animate-skeleton ${ASPECT[variant % ASPECT.length]}`} />
      <div className="space-y-2 p-3">
        <div className="h-3 w-4/5 rounded-xs bg-surface-2 motion-safe:animate-skeleton" />
        <div className="h-3 w-1/2 rounded-xs bg-surface-2 motion-safe:animate-skeleton" />
        <div className="h-3 w-1/3 rounded-xs bg-surface-2 motion-safe:animate-skeleton" />
      </div>
    </div>
  );
}
