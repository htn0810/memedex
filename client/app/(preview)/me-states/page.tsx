import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MemeCardSkeleton } from "@/components/meme/MemeCardSkeleton";
import { Alert } from "@/components/ui/Alert";
import { ProfileHero } from "@/features/profile/components/me/ProfileHero";
import { ProfileHeroSkeleton } from "@/features/profile/components/me/ProfileHeroSkeleton";
import { ProfileMemes } from "@/features/profile/components/me/ProfileMemes";
import { ProfileStatsRow } from "@/features/profile/components/me/ProfileStatsRow";
import {
  mockEmptyProfileStats,
  mockLongProfileUser,
  mockNewbieLevel,
  mockProfileLevel,
  mockProfileUser,
} from "@/features/profile/mocks";

export const metadata: Metadata = { title: "Preview · Profile states", robots: { index: false } };

export default function MeStatesPreview() {
  return (
    <main className="mx-auto w-full max-w-[1180px] space-y-14 px-4 py-10">
      <header className="text-center">
        <h1 className="wordmark font-display text-4xl font-bold uppercase tracking-[0.08em]">Profile states</h1>
        <p className="mt-2 font-text text-sm text-ink-muted">Preview tĩnh của trang /me</p>
      </header>

      <State caption="Đang tải">
        <div className="space-y-6">
          <ProfileHeroSkeleton />
          <ul className="columns-2 gap-3 sm:columns-3 xl:columns-4 [&>li]:mb-3 [&>li]:break-inside-avoid">
            {Array.from({ length: 4 }, (_, i) => (
              <li key={i}>
                <MemeCardSkeleton variant={i} />
              </li>
            ))}
          </ul>
        </div>
      </State>

      <State caption="User mới toanh: Lv.1, chưa up meme nào">
        <div className="space-y-6">
          <ProfileHero user={mockProfileUser} level={mockNewbieLevel} />
          <ProfileStatsRow stats={mockEmptyProfileStats} />
          <ProfileMemes memes={[]} counts={{ mine: 0, saved: 0 }} />
        </div>
      </State>

      <State caption="Tên và email siêu dài, email chưa xác nhận">
        <ProfileHero user={{ ...mockLongProfileUser, status: "PENDING" }} level={mockProfileLevel} />
      </State>

      <State caption="Lỗi tải hồ sơ">
        <Alert title="Ko tải được hồ sơ 😿">Server đang ngủ trưa. Thử lại sau chút nha.</Alert>
      </State>
    </main>
  );
}

function State({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <p className="font-display text-sm font-bold uppercase tracking-[0.1em] text-ink-muted">{caption}</p>
      {children}
    </section>
  );
}
