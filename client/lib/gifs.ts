/**
 * GIFs hot-linked from GIPHY's CDN (not stored in the repo). Ids verified to exist.
 * 200w.webp = animated (3–170 KB); 200w_s.gif = still frame for prefers-reduced-motion.
 * Add a GIF: the id is the last dash-separated segment of its giphy.com URL.
 */
export type Gif = {
  id: string;
  alt: string;
};

export const GIFS = {
  // Auth mascots
  hiCat: { id: "y4nk5bgwpWL6T5Ax9y", alt: "Mèo trắng ghé sát màn hình chào bạn" },
  kungFuCat: { id: "NAdEYIRFMCBhMGkXSq", alt: "Mèo cam tung đòn kung fu" },

  // Trending cat memes
  huhCat: { id: "8Fv9iHDUHtfJbKKJcM", alt: "Mèo trắng nghiêng đầu với chữ HUH?" },
  susCat: { id: "CA7AMjchjkmZTPtsAt", alt: "Mèo cam nhìn nghi ngờ" },
  bananaCat: { id: "ruyS8Zw9sBqE5UjOnY", alt: "Mèo mặc đồ chuối khóc" },
  maxwellCat: { id: "YEbVS1ADVa77fu3NTr", alt: "Mèo đen Maxwell xoay vòng" },
  thumbsUpCat: { id: "PhrqauxthpOfqWTI8L", alt: "Mèo rưng rưng giơ ngón cái" },
  smileCat: { id: "ytbR5ir7J3EhMGqEMp", alt: "Mèo cười híp mắt" },
  politeCat: { id: "hFC2MWZVFTI5FQviEo", alt: "Mèo cam giơ chân chào" },
  typingCat: { id: "JIX9t2j0ZTN9S", alt: "Mèo đen gõ laptop" },
  chipiCat: { id: "47MSji16vXcAIhdy4J", alt: "Mèo hoạt hình nhảy chipi chipi chapa chapa" },
  laughCat: { id: "TbRkubcqlgBksEqMv4", alt: "Mèo há miệng cười lớn" },
  sadKitten: { id: "Lr6hRUytUcabMUlHS6", alt: "Mèo con buồn thiu" },
  screamCat: { id: "RC1DFPEP9Py5FmjUfp", alt: "Mèo trắng hét AAAA" },
  handshakeCats: { id: "umxRbhpV3joNMeS4Xx", alt: "Hai con mèo bắt tay" },

  // Transparent meme stickers for the chase strip (all face right or the viewer)
  cheemsBike: { id: "yEpDhov5g3ua6svUAH", alt: "Cheems đạp xe" },
  swoleDoge: { id: "D7iRjN1iOrO9yuC8kO", alt: "Doge cơ bắp gồng tay" },
  cheemsCry: { id: "fA7KQH1WzO4k6c41HT", alt: "Cheems khóc" },
  dogeFlashlight: { id: "3og0IRHuV70Q8pNMdi", alt: "Doge cầm đèn pin đi tìm" },
  shibaHype: { id: "82xTQ9fZtv0SFlce7Y", alt: "Shiba phấn khích" },
  nyanCat: { id: "mTs11L9uuyGiI", alt: "Nyan Cat bay với cầu vồng" },
  oiiaCat: { id: "ztisqLhP99tVSHG136", alt: "Mèo OIIA xoay vòng" },
  coolCat: { id: "Q66NOUNJj3Tqu9ZWDn", alt: "Mèo đeo kính râm ngầu" },
  danceCat: { id: "c719zh3axgpI1mk09x", alt: "Mèo nhảy múa" },
  bonk: { id: "FMNhx7UfdVQvNIugjj", alt: "Chữ BONK" },
} as const satisfies Record<string, Gif>;

export type GifKey = keyof typeof GIFS;

export const gifUrl = (id: string, variant: "animated" | "still") =>
  `https://media.giphy.com/media/${id}/${variant === "animated" ? "200w.webp" : "200w_s.gif"}`;
