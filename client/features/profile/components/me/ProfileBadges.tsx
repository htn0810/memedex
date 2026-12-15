import type { ProfileBadge } from "@/features/profile/mocks";

export function ProfileBadges({ badges }: { badges: ProfileBadge[] }) {
  const unlocked = badges.filter((b) => b.unlocked).length;

  return (
    <section aria-labelledby="badges-title" className="rounded-xl bg-surface px-4 pb-4 pt-3.5 sm:px-5">
      <h2 id="badges-title" className="mb-3 flex items-baseline justify-between gap-2 font-display text-lg font-bold">
        Huy hiệu sưu tầm
        <span className="font-mono text-sm font-bold text-ink-muted">
          <span className="text-gold">{unlocked}</span>/{badges.length}
        </span>
      </h2>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {badges.map((badge) => (
          <li
            key={badge.id}
            title={badge.hint}
            className={`group flex flex-col items-center gap-1 rounded-md px-2 py-3 text-center transition-colors
                        ${badge.unlocked ? "bg-surface-2 hover:bg-surface-3" : "bg-wash opacity-60"}`}
          >
            <span aria-hidden className={`text-3xl transition-transform ${badge.unlocked ? "group-hover:scale-125 group-hover:-rotate-12" : "grayscale"}`}>
              {badge.unlocked ? badge.emoji : "🔒"}
            </span>
            <span className="font-display text-[0.85rem] font-bold leading-tight">{badge.label}</span>
            <span className="text-[0.7rem] leading-snug text-ink-muted">{badge.unlocked ? badge.hint : "Chưa mở khoá"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
