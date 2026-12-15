import type { ComponentProps } from "react";
import { ProfileBadges } from "@/features/profile/components/me/ProfileBadges";
import { ProfileHero } from "@/features/profile/components/me/ProfileHero";
import { ProfileMemes } from "@/features/profile/components/me/ProfileMemes";
import { ProfileStatsRow } from "@/features/profile/components/me/ProfileStatsRow";
import type { ProfileBadge, ProfileLevel, ProfileStats, ProfileUser } from "@/features/profile/mocks";

type ProfilePageProps = {
  user: ProfileUser;
  level: ProfileLevel;
  stats: ProfileStats;
  badges: ProfileBadge[];
  memes: ComponentProps<typeof ProfileMemes>["memes"];
};

export function ProfilePage({ user, level, stats, badges, memes }: ProfilePageProps) {
  return (
    <main className="relative mx-auto max-w-[1180px] space-y-8 px-4 pb-28 pt-8 sm:px-8 sm:pt-16">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px]">
        <span className="glow left-[8%] top-10 size-80 bg-primary/20" />
        <span className="glow right-[6%] top-32 size-72 bg-gold/15 [animation-delay:-7s]" />
      </div>

      <ProfileHero user={user} level={level} />
      <ProfileStatsRow stats={stats} />
      <ProfileBadges badges={badges} />
      <ProfileMemes memes={memes} counts={{ mine: stats.uploads, saved: stats.saved }} />

      <footer className="text-center font-text text-[0.75rem] text-ink-muted/70">
        GIF từ{" "}
        <a href="https://giphy.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
          GIPHY
        </a>
      </footer>
    </main>
  );
}
