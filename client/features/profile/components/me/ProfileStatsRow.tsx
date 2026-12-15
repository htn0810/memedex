import { formatCount } from "@/lib/format";
import type { ProfileStats } from "@/features/profile/mocks";

const TILES = [
  { key: "uploads", emoji: "📤", label: "Meme đã up" },
  { key: "views", emoji: "👀", label: "Lượt xem" },
  { key: "reactions", emoji: "😂", label: "Lượt thả haha" },
  { key: "saved", emoji: "📌", label: "Đã lưu" },
] as const;

export function ProfileStatsRow({ stats }: { stats: ProfileStats }) {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {TILES.map((tile) => (
        <li
          key={tile.key}
          className="group flex items-center gap-3 rounded-lg bg-surface px-4 py-3.5 ring-1 ring-line transition-[transform,box-shadow] duration-150
                     hover:-translate-y-0.5 hover:shadow-pop hover:ring-line-strong"
        >
          <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-md bg-surface-2 text-2xl transition-transform group-hover:-rotate-12 group-hover:scale-110">
            {tile.emoji}
          </span>
          <span className="min-w-0">
            <span className="block font-mono text-xl font-bold tabular-nums sm:text-2xl">{formatCount(stats[tile.key])}</span>
            <span className="block truncate text-[0.8rem] text-ink-muted">{tile.label}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
