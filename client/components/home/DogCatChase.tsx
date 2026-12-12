import type { ReactNode } from "react";
import { gifUrl, GIFS, type Gif } from "@/lib/gifs";

/**
 * Decorative strip pinned to the bottom of the screen: a meme dog (Cheems/Doge) chases a meme cat
 * (Nyan Cat/OIIA) from left to right. They stop twice for gags (OIIA spin, "ok boomer", BONK, dance-off)
 * but never move backwards. Pure CSS: every sprite, bubble and effect runs on the same 24 s timeline
 * ("Dog-chases-cat strip" in globals.css). Each actor stacks its sprites; CSS shows one at a time.
 * Bubble delays: seconds = timeline % × 0.24. Hidden entirely when the user prefers reduced motion.
 */
export function DogCatChase() {
  return (
    <div
      aria-hidden
      className="chase-strip pointer-events-none fixed inset-x-0 bottom-16 z-30 h-44 overflow-hidden md:bottom-0 md:left-16 lg:left-[190px]"
    >
      {/* soft fade so the actors stay readable over content, plus a ground line */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-bg/90 to-transparent" />
      <div className="absolute inset-x-0 bottom-2 h-px bg-linear-to-r from-transparent via-line-strong to-transparent" />

      {/* DOG: Cheems / Doge */}
      <div className="chase-dog absolute bottom-2 left-0 h-20 w-24 sm:h-24 sm:w-28">
        <Say delay="[animation-delay:2.2s]">Đứng lại con mèo kia!! 😤</Say>
        <Say delay="[animation-delay:5s]" loud>Hù ai? Tao gồng nè 💪</Say>
        <Say delay="[animation-delay:8.2s]">huhu bị bonk 😭</Say>
        <Say delay="[animation-delay:9.6s]">mèo đâu rồi ta 🔦</Say>
        <Say delay="[animation-delay:13.2s]">Ơ nhạc cuốn vậy 🕺</Say>
        <Say delay="[animation-delay:16.8s]" loud>ĐỢI TAO VỚIII</Say>

        <Sprite gif={GIFS.cheemsBike} className="sprite-bike" wrap="run-bob" />
        <Sprite gif={GIFS.swoleDoge} className="sprite-swole" />
        <Sprite gif={GIFS.cheemsCry} className="sprite-cry" />
        <Sprite gif={GIFS.dogeFlashlight} className="sprite-search" wrap="sway" />
        <Sprite gif={GIFS.shibaHype} className="sprite-hype" wrap="hop" />

        {/* BONK lands on the dog's head. Plain <img>: next/image would re-encode the animation. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={gifUrl(GIFS.bonk.id, "animated")}
          alt=""
          width={200}
          height={200}
          loading="eager"
          className="bonk-fx absolute -top-10 left-1/2 h-16 w-auto -translate-x-1/2"
        />
      </div>

      {/* CAT: Nyan / OIIA */}
      <div className="chase-cat absolute bottom-2 left-0 h-20 w-28 sm:h-24 sm:w-32">
        <Say delay="[animation-delay:1.4s]">nyan nyan~ 🌈</Say>
        <Say delay="[animation-delay:4.6s]" loud>OIIA OIIA 🌀</Say>
        <Say delay="[animation-delay:6.5s]">ok boomer 😎</Say>
        <Say delay="[animation-delay:11.3s]" loud>chipi chipi chapa chapa 💃</Say>
        <Say delay="[animation-delay:15.6s]">bye nha cưng 💨</Say>

        <Sprite gif={GIFS.nyanCat} className="sprite-nyan" wrap="fly-wave" />
        <Sprite gif={GIFS.oiiaCat} className="sprite-oiia" />
        <Sprite gif={GIFS.coolCat} className="sprite-cool" />
        <Sprite gif={GIFS.danceCat} className="sprite-dance" wrap="hop" />
      </div>
    </div>
  );
}

/**
 * One costume of an actor. `wrap` adds a looping motion (bob, hop, sway) on a wrapper so it
 * does not fight the sprite's own visibility animation.
 */
function Sprite({ gif, className, wrap }: { gif: Gif; className: string; wrap?: "run-bob" | "hop" | "sway" | "fly-wave" }) {
  // Animated WebP only: the whole strip is display:none under prefers-reduced-motion.
  const img = (
    // eslint-disable-next-line @next/next/no-img-element -- animated WebP, next/image would re-encode it
    <img
      src={gifUrl(gif.id, "animated")}
      alt=""
      width={200}
      height={200}
      loading="eager"
      decoding="async"
      className={`sprite ${className}`}
    />
  );
  return wrap ? <span className={`absolute inset-0 ${wrap}`}>{img}</span> : img;
}

/** Speech bubble above an actor, shown during its slot of the chase timeline. */
function Say({ children, delay, loud = false }: { children: ReactNode; delay: string; loud?: boolean }) {
  return (
    <span
      className={`say absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md px-2.5 py-1 font-display font-bold shadow-pop
                  ${loud ? "bg-gold text-sm text-gold-ink" : "bg-ink text-[0.8rem] text-ink-dark"} ${delay}`}
    >
      {children}
      <span className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-inherit" />
    </span>
  );
}
