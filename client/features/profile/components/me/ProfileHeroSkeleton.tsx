export function ProfileHeroSkeleton() {
  return (
    <div aria-hidden className="rounded-xl bg-surface px-5 pb-6 pt-8 ring-1 ring-line sm:px-8">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end">
        <span className="size-28 rounded-xl bg-surface-2 motion-safe:animate-skeleton sm:size-32" />
        <div className="w-full flex-1 space-y-3">
          <span className="mx-auto block h-3 w-40 rounded-xs bg-surface-2 motion-safe:animate-skeleton sm:mx-0" />
          <span className="mx-auto block h-8 w-64 max-w-full rounded-xs bg-surface-2 motion-safe:animate-skeleton sm:mx-0" />
          <span className="mx-auto block h-3 w-52 rounded-xs bg-surface-2 motion-safe:animate-skeleton sm:mx-0" />
        </div>
      </div>
      <span className="mt-7 block h-3 rounded-full bg-surface-2 motion-safe:animate-skeleton" />
    </div>
  );
}
