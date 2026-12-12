import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FeedEmpty } from "@/components/home/FeedEmpty";
import { MemeCardSkeleton } from "@/components/meme/MemeCardSkeleton";
import { Alert } from "@/components/ui/Alert";

export const metadata: Metadata = { title: "Preview · Home states", robots: { index: false } };

/** Static gallery of the home feed's non-happy states. Dev only (see (preview)/layout.tsx). */
export default function HomeStatesPreview() {
  return (
    <main className="mx-auto w-full max-w-[1180px] space-y-12 px-4 py-10">
      <header className="text-center">
        <h1 className="wordmark font-display text-4xl font-bold uppercase tracking-[0.08em]">Home states</h1>
        <p className="mt-2 font-text text-sm text-ink-muted">Preview tĩnh của feed meme trang chủ</p>
      </header>

      <State caption="Feed đang tải">
        <ul className="columns-2 gap-3 sm:columns-3 xl:columns-4 [&>li]:mb-3 [&>li]:break-inside-avoid">
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i}>
              <MemeCardSkeleton variant={i} />
            </li>
          ))}
        </ul>
      </State>

      <State caption="Feed trống">
        <FeedEmpty />
      </State>

      <State caption="Lỗi tải feed">
        <Alert title="Ko tải được meme 😿">Server đang ngủ trưa. Thử lại sau chút nha.</Alert>
      </State>
    </main>
  );
}

function State({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <p className="inline-block rounded-sm bg-surface-2 px-2 py-1 font-mono text-[0.75rem] text-ink-soft">{caption}</p>
      {children}
    </section>
  );
}
