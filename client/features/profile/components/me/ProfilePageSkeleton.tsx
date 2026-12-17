import { MemeCardSkeleton } from "@/components/meme/MemeCardSkeleton";
import { ProfileHeroSkeleton } from "@/features/profile/components/me/ProfileHeroSkeleton";

export function ProfilePageSkeleton() {
  return (
    <main className="mx-auto max-w-[1180px] space-y-8 px-4 pb-28 pt-8 sm:px-8 sm:pt-16">
      <ProfileHeroSkeleton />
      <ul aria-hidden className="columns-2 gap-3 sm:columns-3 xl:columns-4 [&>li]:mb-3 [&>li]:break-inside-avoid">
        {Array.from({ length: 4 }, (_, i) => (
          <li key={i}>
            <MemeCardSkeleton variant={i} />
          </li>
        ))}
      </ul>
    </main>
  );
}
