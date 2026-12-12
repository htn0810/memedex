import { ShuffleIcon } from "@/components/icons/ShuffleIcon";
import { MemeCard } from "@/components/meme/MemeCard";
import type { MemeSummary } from "@/app/(main)/_mock";

type MemeFeedProps = {
  memes: MemeSummary[];
  /** Selected tab; static until the logic task reads it from searchParams. */
  tab?: "hot" | "new";
};

const TABS = [
  { key: "hot", label: "Đang hot", live: true },
  { key: "new", label: "Mới lên sóng", live: false },
] as const;

export function MemeFeed({ memes, tab = "hot" }: MemeFeedProps) {
  return (
    <section aria-labelledby="feed-title" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="feed-title" className="font-display text-2xl font-bold">
            Meme mèo <span className="text-shimmer">nóng hổi</span>
          </h2>
          <div role="tablist" className="mt-2 flex gap-2">
            {TABS.map((t) => (
              <a
                key={t.key}
                role="tab"
                href={`?tab=${t.key}`}
                aria-selected={t.key === tab}
                className="flex h-[34px] items-center gap-1.5 border-b-2 border-transparent px-2 font-display text-[0.95rem] font-bold text-ink/55
                           transition-colors hover:text-ink/80 aria-selected:border-gold aria-selected:text-ink/90"
              >
                {t.live && <span className="size-2 bg-live motion-safe:animate-live" aria-hidden />}
                {t.label}
              </a>
            ))}
          </div>
        </div>

        <a href="/random" className="btn h-[34px] text-[0.85rem] hover:[&>svg]:rotate-180">
          <ShuffleIcon className="size-4 transition-transform duration-300" />
          Bốc đại 1 meme
        </a>
      </div>

      <ul className="columns-2 gap-3 sm:columns-3 xl:columns-4 [&>li]:mb-3 [&>li]:break-inside-avoid">
        {memes.map((meme, i) => (
          <li key={meme.id}>
            <MemeCard meme={meme} tilt={i % 2 === 0 ? "left" : "right"} eager={i < 4} />
          </li>
        ))}
      </ul>
    </section>
  );
}
