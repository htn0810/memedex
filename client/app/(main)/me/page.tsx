import type { Metadata } from "next";
import { ProfilePage } from "@/features/profile/components/me/ProfilePage";
import { mockProfileBadges, mockProfileLevel, mockProfileStats, mockProfileUser } from "@/features/profile/mocks";
import { mockMemes } from "../_mock";

export const metadata: Metadata = { title: "Của tui" };

export default function MePage() {
  return (
    <ProfilePage
      user={mockProfileUser}
      level={mockProfileLevel}
      stats={mockProfileStats}
      badges={mockProfileBadges}
      memes={mockMemes.slice(0, 8)}
    />
  );
}
