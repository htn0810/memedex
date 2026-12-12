import Link from "next/link";
import { EyeIcon } from "@/components/icons/EyeIcon";
import { GifImage } from "@/components/ui/GifImage";
import { formatCount } from "@/lib/format";
import type { MemeSummary } from "@/app/(main)/_mock";

type MemeCardProps = {
  meme: MemeSummary;
  /** Alternates the hover tilt so a grid feels playful. */
  tilt?: "left" | "right";
  eager?: boolean;
};

const ASPECT = {
  square: "aspect-square",
  portrait: "aspect-[4/5]",
  landscape: "aspect-[4/3]",
} as const;

export function MemeCard({ meme, tilt = "left", eager = false }: MemeCardProps) {
  return (
    <article
      className={`group relative overflow-hidden rounded-lg bg-surface ring-1 ring-line transition-[transform,box-shadow] duration-150
                  hover:-translate-y-1 hover:shadow-pop hover:ring-line-strong ${tilt === "left" ? "hover:-rotate-1" : "hover:rotate-1"}`}
    >
      <Link href={`/m/${meme.id}`} className="block">
        <div className={`relative overflow-hidden bg-surface-2 ${ASPECT[meme.aspect]}`}>
          <GifImage gif={meme.media} eager={eager} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />

          {meme.isHot && (
            <span className="shine absolute left-2 top-2 rounded-xs bg-live px-1.5 py-0.5 font-display text-[0.7rem] font-bold uppercase text-ink motion-safe:animate-pop">
              Hot 🔥
            </span>
          )}

          {/* OCR text slides up on hover: shows what search matched. */}
          <p className="absolute inset-x-2 bottom-2 translate-y-[140%] rounded-sm bg-bg/85 px-2 py-1 font-mono text-[0.75rem] text-ink backdrop-blur transition-transform duration-200 group-hover:translate-y-0">
            <span className="text-gold">chữ:</span> &ldquo;{meme.ocrText}&rdquo;
          </p>
        </div>

        <div className="space-y-1.5 p-3">
          <h3 className="line-clamp-2 font-text text-[0.9rem] font-medium leading-snug">{meme.title}</h3>
          <p className="flex items-center gap-2 text-[0.75rem] text-ink-muted">
            <span className="truncate">@{meme.owner}</span>
            <span aria-hidden>·</span>
            <span className="shrink-0">{meme.uploadedAgo}</span>
          </p>
          <p className="flex items-center gap-3 font-mono text-[0.8rem] tabular-nums text-ink-soft">
            <span className="inline-flex items-center gap-1" title="Lượt xem">
              <EyeIcon className="size-3.5" />
              {formatCount(meme.views)}
            </span>
            <span className="inline-flex items-center gap-1" title="Lượt thả haha">
              <span aria-hidden>😹</span>
              {formatCount(meme.reactions)}
            </span>
          </p>
        </div>
      </Link>
    </article>
  );
}
