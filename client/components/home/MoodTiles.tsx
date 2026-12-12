import Link from "next/link";
import { GifImage } from "@/components/ui/GifImage";
import type { Mood } from "@/app/(main)/_mock";

export function MoodTiles({ moods }: { moods: Mood[] }) {
  return (
    <section aria-labelledby="moods-title" className="space-y-4">
      <h2 id="moods-title" className="font-display text-2xl font-bold">
        Mood hôm nay của bạn là <span className="text-shimmer">gì</span>?
      </h2>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {moods.map((mood, i) => (
          <li key={mood.label}>
            <Link
              href={`/search?q=${encodeURIComponent(mood.query)}`}
              className={`group relative block aspect-[4/3] overflow-hidden rounded-lg ring-1 ring-line transition-transform duration-150 hover:-translate-y-1 hover:ring-gold
                          ${i % 2 === 0 ? "hover:-rotate-2" : "hover:rotate-2"}`}
            >
              <GifImage gif={mood.media} decorative className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-110" />
              <span className="absolute inset-0 bg-linear-to-t from-bg via-bg/40 to-transparent" />
              <span className="absolute inset-x-3 bottom-2.5">
                <span className="block font-display text-xl font-bold">{mood.label}</span>
                <span className="block truncate font-text text-[0.8rem] text-ink/75">{mood.caption}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
