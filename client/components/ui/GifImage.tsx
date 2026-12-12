import { gifUrl, type Gif } from "@/lib/gifs";

type GifImageProps = {
  gif: Gif;
  className?: string;
  width?: number;
  height?: number;
  /** Above-the-fold GIFs load eagerly; the rest lazily. */
  eager?: boolean;
  /** Decorative GIFs (already described by nearby text) get an empty alt. */
  decorative?: boolean;
};

/**
 * Animated GIPHY WebP, swapped for a still frame when the user prefers reduced motion.
 * Plain <img>: next/image would re-encode the animation and cannot switch on reduced motion.
 */
export function GifImage({ gif, className = "", width = 200, height = 200, eager = false, decorative = false }: GifImageProps) {
  return (
    <picture className="contents">
      <source media="(prefers-reduced-motion: reduce)" srcSet={gifUrl(gif.id, "still")} />
      <img
        src={gifUrl(gif.id, "animated")}
        alt={decorative ? "" : gif.alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
