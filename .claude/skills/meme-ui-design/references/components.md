# Component recipes

Static Server Components, Tailwind v4 token classes. Copy, rename, adapt. All examples assume the foundation from `design-tokens.md` and `motion.md` is installed. Icons (`<SearchIcon />` …) are inline SVG components in `client/components/icons/`, `aria-hidden` unless they are the only content.

---

## 1. App shell

Fixed dark rail on the left (≥ `md`), bottom tab bar on mobile, starfield behind everything, content centered.

```tsx
// components/layout/AppShell.tsx
import type { ReactNode } from "react";
import { SideNav } from "./SideNav";
import { BottomNav } from "./BottomNav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh">
      <div aria-hidden className="stars" />
      <SideNav className="fixed inset-y-0 left-0 z-20 hidden md:flex" />
      <main className="relative z-10 px-4 pb-24 pt-8 md:ml-16 md:pb-10 lg:ml-[170px]">
        <div className="mx-auto max-w-[840px]">{children}</div>
      </main>
      <BottomNav className="fixed inset-x-0 bottom-0 z-20 md:hidden" />
    </div>
  );
}
```

## 2. Side navigation

Muted items, current item gets `rail-hover` background, ink text and a **gold icon**. Brand at top, utility links and the user at the bottom.

```tsx
// components/layout/SideNav.tsx
type NavItem = { href: string; label: string; icon: ReactNode; current?: boolean };

export function SideNav({ items, className = "" }: { items: NavItem[]; className?: string }) {
  return (
    <aside className={`w-16 flex-col border-r border-rail-line bg-rail py-2 lg:w-[170px] ${className}`}>
      <a href="/" className="flex h-16 items-center gap-2 px-4 font-display text-2xl font-bold">
        <span>meme</span><span className="text-gold">dex</span>
      </a>
      <nav aria-label="Chính" className="mt-2">
        <ul>
          {items.map((it) => (
            <li key={it.href}>
              <a
                href={it.href}
                aria-current={it.current ? "page" : undefined}
                className="group flex h-12 items-center gap-3 pl-5 pr-4 text-ink-muted transition-colors duration-150
                           hover:text-ink aria-[current=page]:bg-rail-hover aria-[current=page]:text-ink"
              >
                <span className="grid size-7 place-items-center group-aria-[current=page]:text-gold">{it.icon}</span>
                <span className="hidden truncate lg:inline">{it.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto space-y-2 px-2.5">{/* secondary links, UserChip */}</div>
    </aside>
  );
}
```

Bottom nav (mobile): same items, `grid grid-cols-5 h-16 bg-rail border-t border-rail-line`, icon over 11 px label, current = gold icon + ink label.

## 3. Page header

**Hero** (home): display font, one word in gold.

```tsx
<h1 className="text-center font-display text-4xl font-bold leading-[1.15] tracking-[-0.01em] sm:text-5xl">
  <span className="text-gold">Tìm meme</span> bằng chữ trong ảnh
</h1>
```

**Wordmark** (section landing like "Top meme"): uppercase, gold gradient, glow, optional icon above.

```tsx
<header className="flex flex-col items-center gap-3 py-6">
  <TrophyIcon className="size-10 text-ink" />
  <h1 className="wordmark font-display text-4xl font-bold uppercase tracking-[0.08em] sm:text-5xl">Top meme</h1>
</header>
```

## 4. Buttons

```tsx
<button className="btn btn-primary">Tải lên</button>          {/* main action */}
<button className="btn">Huỷ</button>                           {/* neutral */}
<button className="btn btn-light">Đăng nhập</button>           {/* high contrast on dark */}
<button className="btn btn-danger">Xoá meme</button>
<button className="btn btn-gold">Nâng cấp</button>             {/* rare: one per screen */}
<button className="btn btn-primary btn-sm">Xem</button>         {/* row action, 30px */}
<button className="btn" disabled>Đang xử lý…</button>
<button className="btn size-11 px-0" aria-label="Sao chép link"><CopyIcon /></button>
```

Select-like button (filter): `btn h-[34px] pl-2.5 pr-7 text-[0.85rem]` + a chevron absolutely positioned at the right. Use `<details>` for the static dropdown:

```tsx
<details className="relative">
  <summary className="btn h-[34px] list-none pl-2.5 pr-7 text-[0.85rem] [&::-webkit-details-marker]:hidden">
    Tất cả định dạng <ChevronDownIcon className="absolute right-2 size-4" />
  </summary>
  <ul className="absolute right-0 z-30 mt-1 min-w-44 rounded-sm border border-popover-line bg-popover p-1 shadow-pop motion-safe:animate-card-in">
    <li><a className="block rounded-xs px-3 py-2 text-sm hover:bg-surface-2" href="?type=image">Ảnh</a></li>
    <li><a className="block rounded-xs px-3 py-2 text-sm hover:bg-surface-2" href="?type=gif">GIF</a></li>
  </ul>
</details>
```

## 5. Input row (input + attached button)

One bordered container; the border brightens on hover and turns **primary** on focus.

```tsx
<form role="search" className="flex h-[58px] overflow-hidden rounded-xl border border-line bg-surface
                                 transition-colors duration-150 hover:border-line-strong focus-within:border-primary">
  <label htmlFor="q" className="sr-only">Tìm meme</label>
  <input id="q" name="q" type="search" placeholder="Gõ chữ trong meme, có dấu hay ko dấu đều được"
         className="min-w-0 flex-1 bg-transparent px-5 font-text text-base placeholder:text-ink-muted focus:outline-none" />
  <button className="bg-surface-3 px-5 font-display font-bold transition-colors duration-150 hover:bg-surface-2">Tìm</button>
</form>
```

Code-style input (meme id, invite code): add `font-display font-bold tracking-[0.12em] uppercase` to the input.

Standalone field (forms): label `text-sm font-semibold`, input `h-11 w-full rounded-md border border-line bg-surface px-3 font-text focus:border-primary focus:outline-none`, error `text-[0.8rem] text-danger` linked with `aria-describedby`, invalid state `aria-invalid:border-danger`.

## 6. Feature tile (the one gold surface)

Large, 12 px radius, icon left, title + subtitle, thumbnails strip, arrow right. Hover flattens slightly.

```tsx
<a href="/upload" className="flex h-16 items-center gap-3 rounded-xl bg-gold px-5 text-gold-ink
                             transition-[filter] duration-150 hover:brightness-105">
  <UploadIcon className="size-6 shrink-0" />
  <span className="min-w-0 flex-1">
    <span className="block font-display font-bold leading-tight">Tải meme lên</span>
    <span className="block truncate text-[0.8rem] opacity-80">OCR chạy ngay trên máy bạn</span>
  </span>
  <ArrowRightIcon className="size-5 shrink-0" />
</a>
```

## 7. Brand / shortcut tiles

Row of equal tiles: icon over label, 10 px radius, `hover:brightness-110`. For MemeDex use for **categories or share targets**, not copied social blocks.

```tsx
<ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
  {tiles.map((t) => (
    <li key={t.label}>
      <a href={t.href} className={`flex h-[70px] flex-col items-center justify-center gap-1 rounded-lg px-1.5 py-2
                                   font-display text-[0.95rem] font-bold text-white transition-[filter] duration-100
                                   hover:brightness-110 ${t.bgClass}`}>
        {t.icon}<span>{t.label}</span>
      </a>
    </li>
  ))}
</ul>
```

## 8. Underline tabs (section switcher)

Active: ink/90 + 2 px gold underline. Inactive: ink/55. Optional live dot.

```tsx
<div role="tablist" className="flex gap-2">
  <a role="tab" aria-selected="true" href="?tab=new"
     className="h-[34px] border-b-2 border-transparent px-2 font-display text-[0.95rem] font-bold text-ink/55
                transition-colors hover:text-ink/80 aria-selected:border-gold aria-selected:text-ink/90">Mới nhất</a>
  <a role="tab" aria-selected="false" href="?tab=hot"
     className="flex h-[34px] items-center gap-1.5 border-b-2 border-transparent px-2 font-display text-[0.95rem] font-bold text-ink/55
                hover:text-ink/80 aria-selected:border-gold aria-selected:text-ink/90">
    <span className="size-2 bg-live motion-safe:animate-live" aria-hidden /> Đang hot
  </a>
</div>
```

**Segmented tabs** (centered, page-level like Elo/Level): `px-4 h-10 font-bold text-ink-soft aria-selected:text-ink aria-selected:shadow-tab`.

## 9. List well + rows (dense grid)

A faint well (`bg-wash`) holding rows (`bg-wash-2`) in a 3-column grid with 4 px gaps. Row: thumbnail · title + meta · counter · small action.

```tsx
<ul className="grid grid-cols-1 gap-1 rounded-md bg-wash p-1.5 sm:grid-cols-2 lg:grid-cols-3">
  {memes.map((m) => (
    <li key={m.id} className="flex h-12 items-center gap-2.5 bg-wash-2 px-2.5 py-1.5 transition-colors hover:bg-surface-2">
      <img src={m.thumbUrl} alt="" className="size-7 rounded-xs object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-[0.95rem] font-bold leading-tight">{m.title}</p>
        <p className="truncate text-[0.8rem] font-medium text-ink/65">@{m.owner}</p>
      </div>
      <span className="font-mono text-[0.9rem] font-bold tabular-nums">{m.views}</span>
      <a href={`/m/${m.id}`} className="btn btn-primary btn-sm">Xem</a>
    </li>
  ))}
</ul>
```

Locked/private row: whole row `opacity-60`, lock icon after the title, no action button.

## 10. Panel / card

```tsx
<section className="rounded-md bg-surface px-4 pb-4 pt-3.5">
  <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold"><FlameIcon className="size-5 text-gold" /> Hot tuần này</h2>
  {/* content */}
</section>
```

Ranked list inside a panel: rows `h-9 rounded-xs bg-surface-2 px-1.5 pr-2.5 flex items-center gap-2`, rank `w-5 text-right font-mono text-ink-muted`, score right `font-mono font-bold tabular-nums`.

## 11. Podium (top 3)

```tsx
<ol className="grid grid-cols-3 items-end gap-2 text-center">
  {[second, first, third].map((m, i) => {
    const rank = [2, 1, 3][i];
    return (
      <li key={m.id} className={rank === 1 ? "-translate-y-2" : ""}>
        <span className={`block text-left font-mono text-sm font-bold ${rank === 1 ? "text-gold-bright" : "text-ink-soft"}`}>{rank}</span>
        <img src={m.thumbUrl} alt={m.title}
             className={`mx-auto aspect-square w-full rounded-sm object-cover ${rank === 1 ? "ring-2 ring-gold" : "ring-1 ring-line"}`} />
        <p className="mt-1 truncate text-[0.8rem]">{m.title}</p>
        <p className="font-mono font-bold tabular-nums">{m.score}</p>
      </li>
    );
  })}
</ol>
```

## 12. Meme card (gallery)

```tsx
<article className="group overflow-hidden rounded-lg bg-surface ring-1 ring-line transition-[box-shadow,transform] duration-150
                    hover:-translate-y-0.5 hover:ring-line-strong">
  <a href={`/m/${m.id}`} className="block">
    <img src={m.url} alt={m.ocrText || m.title} width={m.w} height={m.h} className="w-full bg-surface-2 object-cover" />
    <div className="p-2.5">
      <h3 className="line-clamp-2 font-text text-sm font-medium">{m.title}</h3>
      <p className="mt-1 flex items-center gap-2 text-[0.8rem] text-ink-muted">
        <span>@{m.owner}</span><span aria-hidden>·</span><span className="font-mono tabular-nums">{m.views} lượt xem</span>
      </p>
    </div>
  </a>
</article>
```

Grid: `columns-2 gap-2 sm:columns-3 lg:columns-4 [&>*]:mb-2 [&>*]:break-inside-avoid` (masonry). Real virtualization comes later with logic.

## 13. Badges, chips, dots

```tsx
<span className="rounded-xs bg-gold px-1.5 py-0.5 font-display text-[0.7rem] font-bold uppercase text-gold-ink shine motion-safe:animate-pop">Mới</span>
<span className="rounded-sm bg-surface-2 px-2 py-1 text-[0.8rem] text-ink-soft">#mèo</span>
<span className="inline-flex items-center gap-1.5 text-sm text-ink/80"><span className="size-2 rounded-full bg-success" /> 706 online</span>
<span className="grid size-4 place-items-center rounded-full bg-live text-[0.65rem] font-bold">1</span>
```

## 14. Toast / popover card

Bottom-right, 4 px radius, border `popover-line`, `shadow-pop`, enters with `animate-card-in`. Two buttons: neutral + primary.

```tsx
<section role="status" className="fixed bottom-4 right-4 z-40 w-[274px] rounded-sm border border-popover-line bg-popover p-3 shadow-pop motion-safe:animate-card-in">
  <div className="flex gap-3">
    <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-surface-2"><BellIcon className="size-5" /></span>
    <div>
      <p className="font-display text-sm font-bold">Bật thông báo</p>
      <p className="font-text text-[0.8rem] text-ink-muted">Biết ngay khi meme của bạn OCR xong.</p>
    </div>
  </div>
  <div className="mt-3 grid grid-cols-2 gap-2">
    <button className="btn btn-sm h-9">Để sau</button>
    <button className="btn btn-primary btn-sm h-9">Bật</button>
  </div>
</section>
```

## 15. Dock bar (collapsible bottom panel)

Tab stuck to the bottom-right: `rounded-t-sm border border-line bg-surface-2 shadow-pop h-10 px-3.5`, built with `<details>` so it opens without JS.

## 16. Skeleton, empty, error

```tsx
{/* skeleton row */}
<li className="flex h-12 items-center gap-2.5 bg-wash-2 px-2.5" aria-hidden>
  <span className="size-7 rounded-xs bg-surface-2 motion-safe:animate-skeleton" />
  <span className="h-3 w-1/2 rounded-xs bg-surface-2 motion-safe:animate-skeleton" />
</li>

{/* empty */}
<div className="flex flex-col items-center gap-3 rounded-md bg-wash px-6 py-12 text-center">
  <GhostIcon className="size-10 text-ink-muted motion-safe:animate-bob" />
  <p className="font-display font-bold">Chưa có meme nào khớp "{q}"</p>
  <p className="font-text text-sm text-ink-muted">Thử bỏ dấu hoặc gõ teencode xem sao.</p>
  <a href="/upload" className="btn btn-primary">Tải meme lên</a>
</div>

{/* error */}
<div role="alert" className="rounded-md border border-danger/40 bg-danger/10 px-4 py-3 text-sm">Không tải được danh sách. Thử lại sau nhé.</div>
```

Loading bar: `relative h-1 overflow-hidden rounded-full bg-surface-2` with a child `absolute inset-y-0 w-1/3 bg-primary motion-safe:animate-[sweep_1.1s_ease-in-out_infinite]`.

## 17. Upload dropzone & queue item (static)

```tsx
<label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line bg-wash px-6 py-10 text-center
                  transition-colors hover:border-primary hover:bg-wash-2 has-[:focus-visible]:border-primary">
  <UploadIcon className="size-8 text-gold" />
  <span className="font-display font-bold">Kéo thả ảnh hoặc bấm để chọn</span>
  <span className="font-text text-[0.8rem] text-ink-muted">PNG, JPG, GIF, WebP · tối đa 10 MB</span>
  <input type="file" name="files" accept="image/*" multiple className="sr-only" />
</label>

<li className="flex items-center gap-3 rounded-md bg-surface p-2.5">
  <img src={item.preview} alt="" className="size-12 rounded-sm object-cover" />
  <div className="min-w-0 flex-1">
    <p className="truncate text-sm font-bold">{item.name}</p>
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
      <div className="h-full bg-primary" style={{ width: `${item.progress}%` }} />
    </div>
    <p className="mt-1 text-[0.75rem] text-ink-muted">{item.stage} · <span className="font-mono">{item.progress}%</span></p>
  </div>
  <button className="btn btn-sm" aria-label="Tạm dừng"><PauseIcon className="size-4" /></button>
</li>
```

(`style={{ width }}` for a progress value is an accepted exception.)

## 18. User chip

```tsx
<a href="/me" className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-rail-hover">
  <img src={user.avatar} alt="" className="size-8 rounded-sm" />
  <span className="hidden min-w-0 lg:block">
    <span className="block truncate text-sm font-bold">{user.name}</span>
    <span className="block truncate text-[0.75rem] text-ink-muted">@{user.handle}</span>
  </span>
</a>
```

## 19. GIF mascot sticker

Tilted, floating framed GIF with a speech bubble, peeking over a card's top edge. Already built: `components/ui/GifSticker.tsx`, `AuthCard`'s `mascot` prop, ids in `lib/gifs.ts`.

```tsx
<AuthCard mascot={<GifSticker gif={GIFS.hiCat} bubble="Hí lô!" />} title={…}>
```

- One mascot per screen, gold ring (`tone="primary"` only if the screen has no gold).
- Bubble text: 1–3 words, playful, Vietnamese/teencode ("Hí lô!", "Vô đây!", "Check mail nha").
- Add a new GIF: register `{ id, alt }` in `GIFS` (id = last segment of the giphy.com URL); `alt` describes the action.

## 20. Lively extras (use sparingly)

| Class | Effect | Where |
|---|---|---|
| `text-shimmer` | light band sweeps through gold text | the highlight word of a hero/card title (replaces `text-gold`) |
| `stagger` | direct children slide in one after another | form/card body container |
| `btn-shine` | one shine sweep on hover | main CTA + secondary big buttons |
| `glow` | blurred blob drifting slowly | 1–2 per page, behind the main card, `bg-gold/15` and `bg-primary/20` |

```tsx
<div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
  <span className="glow left-1/2 top-1/3 size-72 -translate-x-[110%] bg-gold/15" />
  <span className="glow bottom-1/4 left-1/2 size-80 translate-x-[10%] bg-primary/20 [animation-delay:-7s]" />
</div>
```

## 21. Built home pieces (reuse before writing new ones)

| Component | Use |
|---|---|
| `components/ui/GifImage` | Any GIF from `GIFS` (animated WebP + reduced-motion still, lazy unless `eager`) |
| `components/layout/AppShell` (+ `SideNav`, `BottomNav`, `navItems`) | Every page in `app/(main)/` gets it through `app/(main)/layout.tsx` |
| `components/home/Ticker` | Tilted infinite marquee of meme phrases (`.marquee`, pauses on hover) |
| `components/meme/MemeCard` / `MemeCardSkeleton` | Masonry card: GIF, Hot badge, OCR text slides up on hover, mono counts; alternate `tilt` per index |
| `components/home/DogCatChase` | Fixed bottom strip: meme dog (Cheems/Doge) chases meme cat (Nyan/OIIA) left → right on one 24 s CSS timeline. Each actor stacks GIF "costumes" (`Sprite`), CSS shows one per beat; actors only ever move right. Bubbles placed with `animation-delay` (s = % × 0.24). Home only, hidden on reduced motion |

Tone for Gen Z copy: short, teencode allowed (`ko`, `vl`, `nè`, `nha`), emoji in bubbles and badges, never in body paragraphs more than once.

---

# Screen blueprints (MemeDex)

Pick one, then build it from the recipes above.

| Route | Layout (top → bottom) |
|---|---|
| `/` Home / search | Hero title (§3) · search input row (§5) · gold upload tile (§6) · category tiles (§7) · underline tabs Mới nhất / Đang hot (§8) + filter (§4) · list well (§9) or meme grid (§12) · online count (§13) |
| `/m/[id]` Meme detail | Back link · large image in `rounded-lg` panel · title, owner chip, views (mono) · OCR text block in `font-text` panel with copy button · tag chips · actions row (primary Tải về, neutral Chia sẻ, danger Xoá if owner) · related memes grid |
| `/upload` | Wordmark "Tải lên" · dropzone (§17) · queue list (§17) with stages: Nén ảnh / OCR / Đang tải / Xong / Lỗi · sticky footer with primary "Lưu tất cả" |
| `/top` | Wordmark + icon (§3) · segmented tabs Tuần / Tháng / Mọi lúc (§8) · grid of panels (§10), each with podium (§11) + ranked rows 4–10 |
| `/auth/sign-in`, `/auth/sign-up` | Centered `max-w-sm` panel · hero-style title with gold word · fields (§5 standalone) · `btn btn-primary w-full` · divider "hoặc" · `btn btn-light w-full` Google · link to the other form. Also render the error and "check your email" states |
| `/me` Profile | Header panel: avatar, name, handle, stats in mono · underline tabs Meme của tôi / Đã lưu · meme grid · empty state |

Every blueprint: wrap with `AppShell`, show the empty / loading / error variants, and list the logic TODOs in the report.
