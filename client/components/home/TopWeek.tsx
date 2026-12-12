import Link from "next/link";
import { TrophyIcon } from "@/components/icons/TrophyIcon";
import { GifImage } from "@/components/ui/GifImage";
import { formatCount } from "@/lib/format";
import type { MemeSummary } from "@/app/(main)/_mock";

/** Podium of the week's top 3, ordered 2 · 1 · 3. */
export function TopWeek({ top }: { top: MemeSummary[] }) {
  const [first, second, third] = top;
  if (!first || !second || !third) return null;

  const podium = [
    { meme: second, rank: 2, lift: "", ring: "ring-ink-soft", medal: "🥈" },
    { meme: first, rank: 1, lift: "-translate-y-4", ring: "ring-gold", medal: "👑" },
    { meme: third, rank: 3, lift: "", ring: "ring-gold-deep", medal: "🥉" },
  ];

  return (
    <section aria-labelledby="top-title" className="rounded-xl bg-surface px-4 pb-6 pt-5 ring-1 ring-line sm:px-6">
      <header className="mb-8 flex flex-col items-center gap-2 text-center">
        <TrophyIcon className="size-8 text-gold motion-safe:animate-bob" />
        <h2 id="top-title" className="wordmark font-display text-3xl font-bold uppercase tracking-[0.08em]">Top mèo tuần</h2>
        <p className="font-text text-sm text-ink-muted">Xếp theo số lượt thả 😹. Cạnh tranh khốc liệt vl.</p>
      </header>

      <ol className="mx-auto grid max-w-lg grid-cols-3 items-end gap-3 text-center sm:gap-5">
        {podium.map(({ meme, rank, lift, ring, medal }) => (
          <li key={meme.id} className={lift}>
            <Link href={`/m/${meme.id}`} className="group block">
              <span className={`relative mb-2 block text-2xl ${rank === 1 ? "motion-safe:animate-pop" : ""}`} aria-hidden>
                {medal}
              </span>
              <span className={`block aspect-square overflow-hidden rounded-lg ring-4 transition-transform group-hover:-rotate-3 group-hover:scale-105 ${ring}`}>
                <GifImage gif={meme.media} className="size-full object-cover" />
              </span>
              <span className="mt-2 block font-mono text-sm font-bold text-ink-muted">#{rank}</span>
              <span className="line-clamp-2 font-text text-[0.8rem] leading-snug">{meme.title}</span>
              <span className="mt-1 block font-mono font-bold tabular-nums">😹 {formatCount(meme.reactions)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
