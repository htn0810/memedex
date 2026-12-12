# Motion

Motion is **short, physical and purposeful**: things press down, slide in, sweep a shine, pulse when live. No long fades, no parallax, no bouncy springs on layout.

## Timing

| Kind | Duration | Easing |
|---|---|---|
| Button press / hover transform | 120 ms | default (`ease`) |
| Color / background / border change | 160 ms | default |
| Enter (toast, popover, card) | 160 ms | `ease-out` |
| Sheet / modal slide | 200–240 ms | `var(--ease-snap)` |
| Live pulse / blink | 1–1.4 s, infinite, `alternate` | `ease-in-out` |
| Shine sweep on a badge | 3–4 s loop, mostly idle | `ease-in-out` |
| Star twinkle | 3–6 s loop, randomised delays | `ease-in-out` |

## Press physics (buttons)

Done entirely by `.btn` in `design-tokens.md`: resting = 4 px dark bottom edge; hover = moves down 2 px, squashes to 97 % width, edge 2 px; active = down 4 px, 95 % width, edge 1 px. Disabled = 45 % opacity, no transform. Non-`.btn` clickable surfaces (tiles, rows) use `hover:brightness-110` or a background step (`hover:bg-rail-hover`) instead.

## Keyframes (append to `globals.css`)

```css
@theme {
  --animate-card-in: card-in 0.16s ease-out both;
  --animate-sheet-in: sheet-in 0.22s var(--ease-snap) both;
  --animate-row-arrive: row-arrive 1.2s ease-out both;
  --animate-live: live-pulse 1s ease-in-out infinite alternate;
  --animate-blink: blink 1.2s steps(1) infinite;
  --animate-bob: bob 1.2s ease-in-out infinite;
  --animate-skeleton: skeleton 0.9s ease-in-out infinite alternate;
  --animate-pop: pop 3.5s ease-in-out infinite;

  /* Keyframes inside @theme are emitted with their --animate-* utility. */
  @keyframes card-in {
    from { opacity: 0; transform: translateY(8px); }
  }
  @keyframes sheet-in {
    from { transform: translateY(100%); }
  }
  /* New item in a list: gold inset outline that fades out. */
  @keyframes row-arrive {
    0% { opacity: 0; box-shadow: inset 0 0 0 2px var(--color-gold); }
    15% { opacity: 1; }
    100% { box-shadow: inset 0 0 0 2px transparent; }
  }
  @keyframes live-pulse {
    to { opacity: 0.45; }
  }
  @keyframes blink {
    50% { opacity: 0.2; }
  }
  @keyframes bob {
    50% { transform: translateY(-6px); }
  }
  @keyframes skeleton {
    to { opacity: 0.4; }
  }
  /* Badge attention: tiny scale bump near the end of each cycle. */
  @keyframes pop {
    0%, 70%, 100% { transform: scale(1); }
    80% { transform: scale(1.1); }
    90% { transform: scale(1); }
  }
}

/* Used directly by component classes, so keep them outside @theme (always emitted). */
/* Diagonal shine passing over a badge/tile (used on a ::after). */
@keyframes shine {
  0%, 65% { transform: translateX(-130%) skewX(-20deg); }
  90%, 100% { transform: translateX(300%) skewX(-20deg); }
}
/* Loading bar sweep. */
@keyframes sweep {
  from { transform: translateX(-100%); }
  to { transform: translateX(250%); }
}
@keyframes twinkle {
  50% { opacity: 0.25; }
}

@layer components {
  .shine { position: relative; overflow: hidden; }
  .shine::after {
    content: "";
    position: absolute;
    inset: 0;
    width: 40%;
    background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.35), transparent);
    animation: shine 3.5s ease-in-out infinite;
    pointer-events: none;
  }

  /* Starfield background, CSS only (the reference uses a <canvas>; we stay logic-free). */
  .stars {
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    background-image:
      radial-gradient(1px 1px at 12% 18%, rgb(253 245 234 / 0.7), transparent 60%),
      radial-gradient(1px 1px at 68% 9%, rgb(253 245 234 / 0.5), transparent 60%),
      radial-gradient(1.5px 1.5px at 85% 42%, rgb(253 245 234 / 0.6), transparent 60%),
      radial-gradient(1px 1px at 32% 64%, rgb(253 245 234 / 0.45), transparent 60%),
      radial-gradient(1.5px 1.5px at 52% 88%, rgb(253 245 234 / 0.55), transparent 60%),
      radial-gradient(1px 1px at 93% 76%, rgb(253 245 234 / 0.4), transparent 60%);
    background-size: 640px 520px;
  }
  .stars::after {
    content: "";
    position: absolute;
    inset: 0;
    background-image:
      radial-gradient(1px 1px at 24% 36%, rgb(253 245 234 / 0.8), transparent 60%),
      radial-gradient(1.5px 1.5px at 76% 58%, rgb(253 245 234 / 0.7), transparent 60%),
      radial-gradient(1px 1px at 44% 12%, rgb(253 245 234 / 0.6), transparent 60%);
    background-size: 900px 700px;
    animation: twinkle 4.5s ease-in-out infinite;
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  .shine::after, .stars::after { animation: none; }
}
```

## Usage

| Effect | Markup |
|---|---|
| Toast / popover enters | `motion-safe:animate-card-in` |
| Bottom sheet (mobile modal) | `motion-safe:animate-sheet-in` |
| Newly added meme row | `motion-safe:animate-row-arrive` |
| "Live" red dot | `size-2 bg-live motion-safe:animate-live` |
| Recording / unread blink | `motion-safe:animate-blink` |
| Loading mascot/icon | `motion-safe:animate-bob` |
| Skeleton block | `bg-surface-2 rounded-xs motion-safe:animate-skeleton` |
| "New" / "Hot" badge | `shine motion-safe:animate-pop` |
| Stagger a list | `style={{ animationDelay: \`${i * 40}ms\` }}` (only exception to "no inline style") |
| Background | `<div aria-hidden className="stars" />` once in the app shell |

Extra keyframes/classes now in `client/app/globals.css`: `shimmer` (`.text-shimmer`), `float-tilt` + `wiggle` (`.mascot`, wiggles on hover), `bubble-pop` (`.bubble`, 0.5 s delay), `drift` (`.glow`, 14 s), `.stagger` (32 ms-step entrance, max 8 children), `.btn-shine` (hover sweep). All are disabled in the reduced-motion block; the GIF itself switches to a still frame via `<picture>`.

Chase strip keyframes (`chase-*-x` for travel, `cat-*`/`dog-*` for sprite swaps, `fly-wave`, `hop`, `sway`, `bonk`, `run-bob`, `say`) also live in `globals.css`; the story beats are documented in a comment above them. Rules: actors never move left (pauses are fine, reversals read as "not chasing"); one sprite visible per actor at a time; every sprite must face right or the viewer. Retime by editing the percentages there and the matching bubble delays in `DogCatChase.tsx`.

Rules: max one looping attention animation visible per screen region; never animate layout properties (`width`, `height`, `top`) — use `transform`/`opacity`; keep every loop under 20 % duty cycle of motion (mostly idle).
