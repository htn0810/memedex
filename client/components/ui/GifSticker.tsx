import { gifUrl, type Gif } from "@/lib/gifs";

type GifStickerProps = {
  gif: Gif;
  /** Short speech-bubble text next to the sticker. */
  bubble?: string;
  tone?: "gold" | "primary";
  className?: string;
};

const RING = {
  gold: "ring-gold",
  primary: "ring-primary",
} as const;

/**
 * Tilted, floating GIF "sticker" with an optional speech bubble.
 * Shows a still frame when the user prefers reduced motion.
 */
export function GifSticker({ gif, bubble, tone = "gold", className = "" }: GifStickerProps) {
  return (
    <div className={`flex items-start gap-1 ${className}`}>
      <div className={`mascot size-24 overflow-hidden rounded-lg bg-surface-2 shadow-pop ring-4 sm:size-28 ${RING[tone]}`}>
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={gifUrl(gif.id, "still")} />
          {/* GIF/animated WebP from a CDN: plain <img>: next/image would re-encode it and cannot switch on reduced motion. */}
          <img
            src={gifUrl(gif.id, "animated")}
            alt={gif.alt}
            width={96}
            height={96}
            loading="eager"
            decoding="async"
            className="size-full object-cover"
          />
        </picture>
      </div>

      {bubble && (
        <span className="bubble relative mt-1 whitespace-nowrap rounded-md bg-ink px-2.5 py-1 font-display text-sm font-bold text-ink-dark shadow-pop">
          {bubble}
          <span aria-hidden className="absolute -left-1 top-2.5 size-2.5 rotate-45 bg-ink" />
        </span>
      )}
    </div>
  );
}
