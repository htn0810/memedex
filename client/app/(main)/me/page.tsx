import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/features/auth/api/require-user";
import { ProfilePage } from "@/features/profile/components/me/ProfilePage";
import { ProfilePageSkeleton } from "@/features/profile/components/me/ProfilePageSkeleton";
import { mockProfileBadges, mockProfileLevel, mockProfileStats } from "@/features/profile/mocks";
import { mockMemes } from "../_mock";

export const metadata: Metadata = { title: "Của tui" };

export default function MePage() {
  return (
    <Suspense fallback={<ProfilePageSkeleton />}>
      <MeContent />
    </Suspense>
  );
}

async function MeContent() {
  const user = await requireUser();

  // Level, stats, badges and memes stay mocked until the meme service exists.
  return (
    <ProfilePage
      user={user}
      level={mockProfileLevel}
      stats={mockProfileStats}
      badges={mockProfileBadges}
      memes={mockMemes.slice(0, 8)}
    />
  );
}
