import { GifImage } from "@/components/ui/GifImage";
import type { Gif } from "@/lib/gifs";

type GifStickerProps = {
  gif: Gif;
  /** Short speech-bubble text next to the sticker. */
  bubble?: string;
  tone?: "gold" | "primary";
  /** Size utilities for the frame. */
  sizeClass?: string;
  /** Tilt direction of the float animation. */
  tilt?: "left" | "right";
  eager?: boolean;
  className?: string;
};

const RING = {
  gold: "ring-gold",
  primary: "ring-primary",
} as const;

/** Tilted, floating GIF "sticker" with an optional speech bubble. */
export function GifSticker({
  gif,
  bubble,
  tone = "gold",
  sizeClass = "size-24 sm:size-28",
  tilt = "left",
  eager = true,
  className = "",
}: GifStickerProps) {
  return (
    <div className={`flex items-start gap-1 ${className}`}>
      <div
        className={`mascot ${tilt === "right" ? "mascot-right" : ""} shrink-0 overflow-hidden rounded-lg bg-surface-2 shadow-pop ring-4 ${RING[tone]} ${sizeClass}`}
      >
        <GifImage gif={gif} eager={eager} className="size-full object-cover" />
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
