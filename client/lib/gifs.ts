/**
 * GIFs hot-linked from GIPHY's CDN (not stored in the repo).
 * 200w.webp ≈ 175 KB animated; 200w_s.gif ≈ 20 KB still frame for prefers-reduced-motion.
 */
export type Gif = {
  id: string;
  alt: string;
};

export const GIFS = {
  hiCat: { id: "y4nk5bgwpWL6T5Ax9y", alt: "Mèo trắng ghé sát màn hình chào bạn" },
  kungFuCat: { id: "NAdEYIRFMCBhMGkXSq", alt: "Mèo cam tung đòn kung fu" },
} as const satisfies Record<string, Gif>;

export const gifUrl = (id: string, variant: "animated" | "still") =>
  `https://media.giphy.com/media/${id}/${variant === "animated" ? "200w.webp" : "200w_s.gif"}`;
