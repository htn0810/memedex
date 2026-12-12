/** Tilted infinite ticker. Items are rendered twice so the loop is seamless. */
export function Ticker({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative -mx-4 -rotate-2 overflow-hidden border-y-2 border-gold/60 bg-surface-2 py-2.5 sm:-mx-8" aria-label="Câu meme đang trend">
      <ul className="marquee flex w-max gap-8 whitespace-nowrap font-display text-lg font-bold uppercase tracking-[0.06em]">
        {row.map((text, i) => (
          <li key={`${text}-${i}`} aria-hidden={i >= items.length} className="flex items-center gap-8">
            <span className={i % 2 === 0 ? "text-gold" : "text-ink"}>{text}</span>
            <span className="text-ink-muted" aria-hidden>🐾</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
