# Design tokens

Values were measured from the reference site's computed styles and renamed into MemeDex tokens. Use the **token names** in markup; the hex values live only in `globals.css`.

## Color

### Surfaces (dark, navy-tinted — never pure black)

| Token | Hex | Use |
|---|---|---|
| `bg` | `#12151f` | page background (`<html>`) |
| `rail` | `#0d1017` | side navigation, top/bottom bars |
| `rail-line` | `#222838` | dividers inside the rail |
| `rail-hover` | `#171b26` | nav item hover / current background |
| `surface` | `#161926` | panels, cards, input rows |
| `surface-2` | `#1f2433` | neutral buttons, list rows, select |
| `surface-3` | `#1e2233` | attached input button (join/search submit) |
| `popover` | `#161b27` | toasts, popovers, menus |
| `popover-line` | `#3a4358` | border of popovers |
| `line` | `rgb(255 255 255 / 0.10)` | default 1px borders |
| `line-strong` | `rgb(255 255 255 / 0.20)` | hovered borders |
| `wash` | `rgb(253 245 234 / 0.03)` | well behind a list |
| `wash-2` | `rgb(253 245 234 / 0.06)` | list row on a well |

### Text (warm off-white, not pure white)

| Token | Hex | Use |
|---|---|---|
| `ink` | `#fdf5ea` | primary text |
| `ink-soft` | `#a7aec3` | inactive tab, secondary label |
| `ink-muted` | `#8a90a6` | nav items, captions, placeholders |
| `ink-dark` | `#12151f` | text on light/gold buttons |

Opacity variants are fine: `text-ink/65` (meta line under a title), `text-ink/55` (inactive tab), `text-ink/90` (active tab).

### Accent & actions

| Token | Hex | Use |
|---|---|---|
| `gold` | `#e8b44c` | brand highlight word, current nav icon, active tab underline, featured tile |
| `gold-bright` | `#ffd24a` | active segmented tab underline, rank #1 |
| `gold-deep` | `#b5712a` | bottom of the gold gradient |
| `gold-ink` | `#2a1d08` | text on gold |
| `gold-shadow` | `#3a1d0e` | hard drop shadow under gold wordmark |
| `primary` | `#6d5bd0` | primary buttons, focus border of inputs |
| `primary-hover` | `#7d6be0` | primary hover |
| `danger` | `#d9534f` | destructive buttons |
| `live` | `#e5484d` | "live / đang diễn ra" dot, notification badge |
| `success` | `#3fb950` | online dot, success toast (MemeDex addition) |

Brand tiles (only for real third-party links): Discord `#5865f2`, Facebook `#1877f2`, Messenger gradient `linear-gradient(45deg,#0099ff,#a033ff 55%,#ff5280 85%)`.

**Color rules**
- Gold = "brand + where you are". Purple = "do this". Never put both on the same button.
- At most one gold surface (a featured tile) per screen; elsewhere gold is text, icon or underline.
- Large areas stay navy; color comes from small elements, avatars and meme thumbnails.

## Typography

| Token | Family | Use |
|---|---|---|
| `font-display` | **Chakra Petch** 400/500/600/700 | UI default: headings, nav, buttons, tabs, labels |
| `font-text` | **Be Vietnam Pro** 400/500/600 | paragraphs, descriptions, OCR text, chat |
| `font-mono` | **JetBrains Mono** (variable) | counts, scores, ids, room/meme codes |

All three have Vietnamese subsets — required for diacritics.

Chakra Petch runs small and wide; the reference scales it ~110 %. Use the sizes below rather than Tailwind defaults when matching the look:

| Role | Class |
|---|---|
| Hero title | `font-display text-5xl font-bold tracking-[-0.01em] leading-[1.15]` (48 px) |
| Wordmark title | `font-display text-5xl font-bold uppercase tracking-[0.08em]` + `.wordmark` (gold gradient) |
| Section title | `font-display text-lg font-bold` |
| Tab | `font-display text-[0.95rem] font-bold` |
| Button | `font-display text-[0.85rem] font-bold` (small) / `text-base font-bold` (large) |
| Body | `font-text text-[0.95rem] leading-relaxed` |
| Meta / caption | `text-[0.8rem] font-medium text-ink/65` |
| Code input | `font-display text-[1.05rem] font-bold tracking-[0.12em]` |
| Numbers | `font-mono tabular-nums font-bold` |

## Radius

| Token | px | Use |
|---|---|---|
| `rounded-xs` | 3 | list rows |
| `rounded-sm` | 4 | buttons, selects, popovers, chips |
| `rounded-md` | 6 | panels, list wells, nav pills |
| `rounded-lg` | 10 | brand/social tiles, meme thumbnails |
| `rounded-xl` | 12 | hero tiles, input rows |

Small radii are part of the look; avoid `rounded-full` except avatars and dots.

## Elevation

| Token | Value | Use |
|---|---|---|
| `shadow-raised` | `0 2px 4px rgb(0 0 0/.15), inset 0 -4px 0 rgb(0 0 0/.25)` | resting button (thick bottom edge) |
| `shadow-raised-hover` | `0 1px 2px rgb(0 0 0/.10), inset 0 -2px 0 rgb(0 0 0/.25)` | hover: edge halves |
| `shadow-raised-press` | `0 0 1px rgb(0 0 0/.05), inset 0 -1px 0 rgb(0 0 0/.25)` | active: almost flat |
| `shadow-pop` | `0 6px 18px rgb(0 0 0/.35)` | toasts, menus, dock |
| `shadow-tab` | `inset 0 -3px 0 var(--color-gold-bright)` | active segmented tab |

## Sizing & layout

- Side rail width `w-[170px]` (≥ `lg`), icon rail `w-16` (`md`), bottom bar below `md`.
- Nav item `h-12 pl-5 pr-4`; icon 28 px box.
- Button heights: `h-11` default (44), `h-[34px]` select/filter, `h-[30px]` row action.
- Content column `max-w-[490px]` for hero/form blocks, `max-w-[840px]` for lists and grids.
- List grid: 3 columns ≥ `lg`, 2 ≥ `sm`, 1 below; `gap-1` (rows nearly touch, separated by color, not borders).
- Spacing rhythm: 4 / 6 / 8 / 10 / 12 / 16 / 20 / 24 px. Sections separated by 24–40 px.

## Breakpoints

Tailwind defaults are fine: `sm 640`, `md 768`, `lg 1024`, `xl 1280`. Rail switches at `md` (bottom bar → icon rail) and `lg` (icon rail → full rail).

---

## `client/app/globals.css` (foundation)

```css
@import "tailwindcss";

@theme {
  /* surfaces */
  --color-bg: #12151f;
  --color-rail: #0d1017;
  --color-rail-line: #222838;
  --color-rail-hover: #171b26;
  --color-surface: #161926;
  --color-surface-2: #1f2433;
  --color-surface-3: #1e2233;
  --color-popover: #161b27;
  --color-popover-line: #3a4358;
  --color-line: rgb(255 255 255 / 0.1);
  --color-line-strong: rgb(255 255 255 / 0.2);
  --color-wash: rgb(253 245 234 / 0.03);
  --color-wash-2: rgb(253 245 234 / 0.06);

  /* text */
  --color-ink: #fdf5ea;
  --color-ink-soft: #a7aec3;
  --color-ink-muted: #8a90a6;
  --color-ink-dark: #12151f;

  /* accent & actions */
  --color-gold: #e8b44c;
  --color-gold-bright: #ffd24a;
  --color-gold-deep: #b5712a;
  --color-gold-ink: #2a1d08;
  --color-gold-shadow: #3a1d0e;
  --color-primary: #6d5bd0;
  --color-primary-hover: #7d6be0;
  --color-danger: #d9534f;
  --color-live: #e5484d;
  --color-success: #3fb950;

  /* radius */
  --radius-xs: 3px;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 10px;
  --radius-xl: 12px;

  /* elevation */
  --shadow-raised: 0 2px 4px rgb(0 0 0 / 0.15), inset 0 -4px 0 rgb(0 0 0 / 0.25);
  --shadow-raised-hover: 0 1px 2px rgb(0 0 0 / 0.1), inset 0 -2px 0 rgb(0 0 0 / 0.25);
  --shadow-raised-press: 0 0 1px rgb(0 0 0 / 0.05), inset 0 -1px 0 rgb(0 0 0 / 0.25);
  --shadow-pop: 0 6px 18px rgb(0 0 0 / 0.35);
  --shadow-tab: inset 0 -3px 0 var(--color-gold-bright);

  /* motion: see references/motion.md for keyframes */
  --ease-snap: cubic-bezier(0.2, 0.8, 0.2, 1);
}

@theme inline {
  --font-display: var(--font-chakra), system-ui, sans-serif;
  --font-text: var(--font-be-vietnam), system-ui, sans-serif;
  --font-mono: var(--font-jetbrains), ui-monospace, monospace;
}

@layer base {
  html {
    background: var(--color-bg);
    color: var(--color-ink);
    color-scheme: dark;
  }
  body {
    font-family: var(--font-display);
    -webkit-font-smoothing: antialiased;
  }
  ::selection {
    background: color-mix(in oklab, var(--color-gold) 40%, transparent);
  }
  :focus-visible {
    outline: 2px solid var(--color-ink);
    outline-offset: 2px;
  }
}

@layer components {
  /* Chunky pressable button. Variants via .btn-primary / .btn-light / .btn-danger / .btn-gold. */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    height: 2.75rem;
    padding-inline: 1rem;
    border-radius: var(--radius-sm);
    background: var(--color-surface-2);
    color: var(--color-ink);
    font-weight: 700;
    box-shadow: var(--shadow-raised);
    transition: transform 0.12s, box-shadow 0.12s, background-color 0.16s, color 0.16s;
    cursor: pointer;
    user-select: none;
  }
  .btn:hover:not(:disabled, [aria-disabled="true"]) {
    transform: translateY(2px) scaleX(0.97);
    box-shadow: var(--shadow-raised-hover);
  }
  .btn:active:not(:disabled, [aria-disabled="true"]) {
    transform: translateY(4px) scaleX(0.95);
    box-shadow: var(--shadow-raised-press);
  }
  .btn:disabled,
  .btn[aria-disabled="true"] {
    opacity: 0.45;
    cursor: not-allowed;
    transform: none;
  }
  .btn-primary { background: var(--color-primary); color: #fff; }
  .btn-primary:hover:not(:disabled) { background: var(--color-primary-hover); }
  .btn-light { background: var(--color-ink); color: var(--color-ink-dark); }
  .btn-danger { background: var(--color-danger); color: #fff; }
  .btn-gold { background: var(--color-gold); color: var(--color-gold-ink); }
  .btn-sm { height: 30px; padding-inline: 0.875rem; font-size: 0.85rem; }

  /* Gold gradient wordmark with a hard drop shadow + soft glow. */
  .wordmark {
    background: linear-gradient(var(--color-gold) 0%, #d9a03e 55%, var(--color-gold-deep) 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 3px 0 var(--color-gold-shadow))
      drop-shadow(0 0 18px rgb(232 180 76 / 0.25));
  }
}

/* keyframes + .stars background: paste from references/motion.md */
```

## `client/app/layout.tsx` (fonts)

```tsx
import type { Metadata } from "next";
import { Be_Vietnam_Pro, Chakra_Petch, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const chakra = Chakra_Petch({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-chakra",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  weight: ["400", "500", "600"],
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MemeDex",
  description: "Thư viện meme Việt, tìm theo chữ trong ảnh",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${chakra.variable} ${beVietnam.variable} ${jetbrains.variable} h-full`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
```

Remove the Geist fonts and the default `:root`/`prefers-color-scheme` block when installing this foundation: MemeDex is dark-only for now.
