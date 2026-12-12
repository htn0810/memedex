import Link from "next/link";
import { SearchIcon } from "@/components/icons/SearchIcon";
import { GifSticker } from "@/components/ui/GifSticker";
import { formatNumber } from "@/lib/format";
import { GIFS } from "@/lib/gifs";
import type { HomeStats, TrendingTag } from "@/app/(main)/_mock";

type HomeHeroProps = {
  stats: HomeStats;
  trending: TrendingTag[];
};

export function HomeHero({ stats, trending }: HomeHeroProps) {
  return (
    <section className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="stagger space-y-6">
        <p className="inline-flex items-center gap-2 rounded-sm bg-surface-2 px-2.5 py-1 font-display text-[0.8rem] font-bold text-ink-soft">
          <span className="size-2 rounded-full bg-live motion-safe:animate-live" aria-hidden />
          <span className="font-mono tabular-nums text-ink">{formatNumber(stats.online)}</span> con mèo đang lướt meme
        </p>

        <h1 className="font-display text-[2.6rem] font-bold leading-[1.05] tracking-[-0.02em] sm:text-6xl">
          Gõ chữ trong ảnh,
          <br />
          ra <span className="text-shimmer">meme</span> liền{" "}
          <span className="inline-block origin-bottom motion-safe:animate-[wiggle_1.2s_ease-in-out_2s_infinite]">😼</span>
        </h1>

        <p className="max-w-xl font-text text-base leading-relaxed text-ink/75 sm:text-lg">
          Nhớ mỗi câu &ldquo;huh?&rdquo; mà ko nhớ meme nào? Gõ đại, có dấu hay ko dấu, teencode cũng chơi luôn.
          Hơn <span className="font-mono font-bold text-ink">{formatNumber(stats.memes)}</span> meme mèo đang chờ bạn.
        </p>

        <form role="search" action="/search" className="flex h-[60px] max-w-xl overflow-hidden rounded-xl border border-line bg-surface shadow-pop transition-colors duration-150 hover:border-line-strong focus-within:border-primary">
          <label htmlFor="home-q" className="sr-only">Tìm meme theo chữ trong ảnh</label>
          <span className="grid w-12 place-items-center text-ink-muted" aria-hidden>
            <SearchIcon className="size-5" />
          </span>
          <input
            id="home-q"
            name="q"
            type="search"
            placeholder="thử gõ: huh, meo khoc, chipi chapa…"
            className="min-w-0 flex-1 bg-transparent pr-3 font-text text-base placeholder:text-ink-muted/70 focus:outline-none"
          />
          <button className="btn btn-primary btn-shine m-1.5 h-auto rounded-md px-5">Tìm</button>
        </form>

        <div className="max-w-xl">
          <p className="mb-2 font-display text-[0.8rem] font-bold uppercase tracking-[0.08em] text-ink-muted">Đang hot 🔥</p>
          <ul className="flex flex-wrap gap-2">
            {trending.map((tag, i) => (
              <li key={tag.label}>
                <Link
                  href={`/search?q=${encodeURIComponent(tag.label)}`}
                  className="group inline-flex items-center gap-1.5 rounded-sm bg-surface-2 px-2.5 py-1.5 text-sm text-ink-soft shadow-raised transition-[transform,color,box-shadow] duration-150
                             hover:translate-y-0.5 hover:text-ink hover:shadow-raised-hover hover:-rotate-2 even:hover:rotate-2"
                >
                  <span className="text-gold">#</span>
                  {tag.label}
                  {i < 3 && <span className="font-mono text-[0.7rem] text-live">▲</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Sticker collage (desktop) */}
      <div className="relative hidden h-[380px] lg:block">
        <GifSticker gif={GIFS.huhCat} bubble="HUH?" sizeClass="size-40" className="absolute left-4 top-0" />
        <GifSticker gif={GIFS.maxwellCat} bubble="xoay xoay" tilt="right" sizeClass="size-32" className="absolute right-0 top-24 [&_.mascot]:[animation-delay:-1.1s]" />
        <GifSticker gif={GIFS.bananaCat} bubble="huhu 😭" sizeClass="size-32" className="absolute bottom-0 left-0 [&_.mascot]:[animation-delay:-2s]" />
        <GifSticker gif={GIFS.thumbsUpCat} tilt="right" sizeClass="size-24" className="absolute bottom-6 right-10 [&_.mascot]:[animation-delay:-0.6s]" />
      </div>

      {/* Sticker row (mobile/tablet) */}
      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 pt-2 lg:hidden">
        <GifSticker gif={GIFS.huhCat} bubble="HUH?" sizeClass="size-24" />
        <GifSticker gif={GIFS.maxwellCat} tilt="right" sizeClass="size-24" />
        <GifSticker gif={GIFS.bananaCat} bubble="huhu" sizeClass="size-24" />
      </div>
    </section>
  );
}
