import type { ComponentProps } from "react";
import { MemeCard } from "@/components/meme/MemeCard";
import { ProfileMemesEmpty } from "@/features/profile/components/me/ProfileMemesEmpty";

type Meme = ComponentProps<typeof MemeCard>["meme"];

type ProfileMemesProps = {
  memes: Meme[];
  /** Selected tab; static until the logic task reads it from searchParams. */
  tab?: "mine" | "saved";
  counts: { mine: number; saved: number };
};

const TABS = [
  { key: "mine", label: "Meme của tui" },
  { key: "saved", label: "Đã lưu" },
] as const;

export function ProfileMemes({ memes, tab = "mine", counts }: ProfileMemesProps) {
  return (
    <section aria-labelledby="profile-memes-title" className="space-y-4">
      <h2 id="profile-memes-title" className="sr-only">Meme</h2>
      <div role="tablist" className="flex gap-2 border-b border-line">
        {TABS.map((t) => (
          <a
            key={t.key}
            role="tab"
            href={`?tab=${t.key}`}
            aria-selected={t.key === tab}
            className="-mb-px flex h-10 items-center gap-2 border-b-2 border-transparent px-2 font-display text-[0.95rem] font-bold text-ink/55
                       transition-colors hover:text-ink/80 aria-selected:border-gold aria-selected:text-ink/90"
          >
            {t.label}
            <span className="rounded-xs bg-surface-2 px-1.5 font-mono text-[0.75rem] tabular-nums">{counts[t.key]}</span>
          </a>
        ))}
      </div>

      {memes.length === 0 ? (
        <ProfileMemesEmpty />
      ) : (
        <ul className="columns-2 gap-3 sm:columns-3 xl:columns-4 [&>li]:mb-3 [&>li]:break-inside-avoid">
          {memes.map((meme, i) => (
            <li key={meme.id}>
              <MemeCard meme={meme} tilt={i % 2 === 0 ? "left" : "right"} eager={i < 4} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
