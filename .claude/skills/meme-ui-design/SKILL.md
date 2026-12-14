---
name: meme-ui-design
description: Build static, logic-free MemeDex UI (pages, layouts, components) in client/ with the project's dark arcade design system — navy surfaces, gold accent, purple actions, chunky "pressable" buttons, Chakra Petch + Be Vietnam Pro type, light CSS-only motion. Use when the user asks to mock up, scaffold, sketch, or style a screen or component before wiring data, state or API calls.
---

# MemeDex UI design (static first)

Goal: produce the **look** of a screen fast — real markup, real styles, fake data — so the user can see and tweak it before any logic is written. Logic is added later by a normal feature task.

## Design language in one paragraph

Night-time game lobby. A deep navy app background with faint twinkling stars, a darker fixed side rail, and slightly lighter panels. **Gold** (`accent`) marks "you are here" and the brand highlight word; **purple** (`primary`) is the call to action. Buttons are chunky and tactile: a dark inset bottom edge makes them look raised, and on hover/press they sink a few pixels. Corners are small (3–6 px) for controls and rows, 10–12 px for feature tiles. Headings use a squared techno face (Chakra Petch), long text uses Be Vietnam Pro (full Vietnamese diacritics), numbers use JetBrains Mono. Motion is short (120–160 ms) and functional: slide-ins, a press, a shine sweep, a pulse for "live".

Inspired by a Vietnamese party-game site; **do not copy** its logo, name, pixel-art icons, mascot, copy text or seasonal decorations. MemeDex keeps its own brand and assets.

## Hard rules for this skill

1. **No logic.** No `"use client"`, no hooks (`useState`, `useEffect`, …), no event handlers (`onClick`, `onChange`), no `fetch`, no Server Actions, no Redux. Pages and components are plain Server Components that render props.
2. **Interactive states are shown with CSS and attributes only:** `hover:`, `active:`, `focus-visible:`, `disabled`, `aria-current="page"`, `aria-selected`, `data-state="open"`, `<details>/<summary>` for disclosure, `:has()`/`peer`/`group` for simple visual toggles. Forms use `<form>` with no `action` yet, inputs with `name`, `placeholder`, `required`.
3. **Fake data lives in one typed file per feature:** `client/features/<feature>/mocks.ts` (see CLAUDE.md › Frontend layout). Export `type`s that match what the API will return, so the logic task can swap the import later. Vietnamese sample text, with diacritics and some teencode (`ko`, `j`, `vl`), so typography is tested for real.
4. **Tailwind CSS v4 only.** Tokens come from `@theme` in `client/app/globals.css` (see `references/design-tokens.md`). Use token classes (`bg-surface`, `text-ink-muted`, `font-display`), never raw hex in markup. No CSS-in-JS, no `tailwind.config.js`, no inline `style` except data-driven values Tailwind cannot know at build time (progress `width`, stagger `animationDelay`).
5. **Keyframes and reusable component classes** (`.btn`, `.stars`) go in `globals.css` under `@layer components` / `@keyframes`; everything else is utilities in markup.
6. **Accessible by default:** semantic elements (`nav`, `main`, `section`, `ul/li`, `button`, `a`), labels on inputs, `alt` on images, `aria-label` on icon-only buttons, visible `focus-visible` ring, `motion-safe:` / `prefers-reduced-motion` respected. `<html lang="vi">`.
7. **Images:** `next/image` with width/height for real assets; for placeholders use a tinted `div` with `aspect-*` or `https://placehold.co` only if the user agrees. **GIFs** come from GIPHY ids registered in `client/lib/gifs.ts` and render through `GifSticker` (hot-linked `200w.webp`, still `200w_s.gif` for reduced motion, plain `<img>` inside `<picture>`); keep a "GIF từ GIPHY" credit on pages that show them. Do not download GIFs into the repo without asking. Icons: inline SVG (lucide-style, 1.75 stroke) in `client/components/icons/`; do not add an icon library without asking.
8. Follow `CLAUDE.md`: no new dependencies unless asked (state the problem it solves), TypeScript strict, no `any`.

## Where files go

```
client/
├─ app/
│  ├─ globals.css               # @theme tokens, @layer components, @keyframes
│  ├─ layout.tsx                # fonts, <html lang="vi">, AppShell
│  └─ <route>/
│     └─ page.tsx               # thin Server Component: renders the feature's screen
├─ features/<feature>/
│  ├─ components/<screen>/      # the screen's components (MemeCard, UploadDropzone…)
│  └─ mocks.ts                  # typed fake data for this feature
└─ components/
   ├─ ui/                       # shared primitives: Button, Input, Tabs, Panel, Badge, Avatar…
   ├─ layout/                   # AppShell, SideNav, PageHeader
   └─ icons/                    # inline SVG components
```

One component per file, named export, props typed with `type XProps = {…}`. No barrel `index.ts`.

## Workflow

1. **Clarify the screen in one line** (what it shows, main action). If the request is vague, pick the closest MemeDex screen from `references/components.md › Screen blueprints` and say which.
2. **Ensure the foundation exists.** If `globals.css` still has the Next.js default, install the tokens, component classes and keyframes from `references/design-tokens.md` and `references/motion.md`, and the fonts in `layout.tsx`. Do this once; afterwards only extend.
3. **Write `mocks.ts`** with the types and 6–30 realistic rows (enough to see wrapping, long names, empty values).
4. **Compose the page** from the recipes in `references/components.md`. Reuse existing components in `client/components/` and the feature's `components/`; create a primitive only when the recipe is used twice.
5. **Show every state statically** that the user will need to judge: default, hover/active (just CSS), selected/current, disabled, empty, loading skeleton, error. Empty/loading/error go in a preview route group, `app/(preview)/<route>-states/page.tsx`, rendering each variant one under another with a small caption, so the real page stays clean. `app/(preview)/layout.tsx` calls `notFound()` in production, so these routes are dev-only; never remove that guard. Delete the preview routes when the logic lands.
6. **Check responsiveness** at 390 px, 768 px, 1280 px: side rail collapses to a bottom bar or icon rail below `md`, grids drop columns, nothing overflows horizontally.
7. **Run `pnpm lint` and `pnpm build`** in `client/` and fix errors. If the user wants to see it, run `pnpm dev` and open the route.
8. **Report** what was built, file list, which parts are mock, and what logic is left for later (bullet list of TODOs: data source, handlers, client components that will need `"use client"`).

## Self-check before finishing

- [ ] No `"use client"`, hooks, handlers, fetch
- [ ] Only token classes; no raw hex in TSX
- [ ] Display font on headings/buttons, text font on paragraphs, mono on numbers/counters
- [ ] Gold used only for brand highlight + current/selected; purple only for primary action
- [ ] Buttons have hover/active press + focus ring + disabled style
- [ ] Animations wrapped in `motion-safe:` or covered by the reduced-motion block
- [ ] Vietnamese text renders with correct diacritics in all three fonts
- [ ] `pnpm lint` and `pnpm build` pass

## References

- `references/design-tokens.md` — colors, fonts, radius, shadows, spacing, breakpoints + ready `globals.css` and `layout.tsx` snippets.
- `references/components.md` — component recipes (Tailwind markup) and MemeDex screen blueprints.
- `references/motion.md` — keyframes, timings, press physics, star background, reduced motion.
