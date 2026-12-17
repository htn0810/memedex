import Link from "next/link";
import { MailIcon } from "@/components/icons/MailIcon";
import { UploadIcon } from "@/components/icons/UploadIcon";
import { GifSticker } from "@/components/ui/GifSticker";
import { GIFS } from "@/lib/gifs";
import type { ProfileLevel, ProfileUser } from "@/features/profile/mocks";

type ProfileHeroProps = {
  user: ProfileUser;
  level: ProfileLevel;
};

const STATUS = {
  ACTIVE: { label: "Đã xác thực", dot: "bg-success" },
  PENDING: { label: "Chờ xác nhận email", dot: "bg-gold" },
  LOCKED: { label: "Đang bị khoá", dot: "bg-danger" },
} as const;

export function ProfileHero({ user, level }: ProfileHeroProps) {
  const initial = user.displayName.trim().charAt(0).toUpperCase() || "?";
  const progress = Math.min(100, Math.round((level.xp / level.nextLevelXp) * 100));
  const status = STATUS[user.status];

  return (
    <section aria-labelledby="profile-name" className="relative pt-14 sm:pt-0">
      {/* Mascot peeks over the card's top-right corner. */}
      <GifSticker
        gif={GIFS.coolCat}
        bubble="Đỉnh nóc! 😎"
        tilt="right"
        sizeClass="size-20 sm:size-24"
        className="absolute right-3 top-0 z-10 sm:-top-10 sm:right-6"
      />

      <div className="rounded-xl bg-linear-to-br from-gold/50 via-primary/40 to-line p-px shadow-pop">
        <div className="stars relative overflow-hidden rounded-xl bg-surface px-5 pb-6 pt-8 sm:px-8">
          <div className="stagger flex flex-col items-center gap-6 text-center sm:flex-row sm:items-end sm:text-left">
            <div className="relative shrink-0">
              <div
                className="group grid size-28 -rotate-3 place-items-center rounded-xl bg-primary shadow-raised ring-4 ring-gold
                           transition-transform duration-150 hover:rotate-3 hover:scale-105 sm:size-32"
              >
                <span aria-hidden className="font-display text-6xl font-bold text-ink drop-shadow sm:text-7xl">
                  {initial}
                </span>
              </div>
              <span className="shine absolute -bottom-2 -right-3 rounded-xs bg-gold px-2 py-0.5 font-mono text-[0.8rem] font-bold text-gold-ink shadow-pop motion-safe:animate-pop">
                Lv.{level.level}
              </span>
              <span aria-hidden className="absolute -left-4 -top-3 text-xl motion-safe:animate-bob">✨</span>
              <span aria-hidden className="absolute -right-5 top-6 text-lg motion-safe:animate-bob [animation-delay:-0.6s]">😹</span>
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-display text-sm font-bold uppercase tracking-[0.12em] text-ink-soft">Thẻ thành viên MemeDex</p>
              <h1 id="profile-name" className="break-words font-display text-3xl font-bold leading-tight sm:text-4xl">
                <span className="text-shimmer">{user.displayName}</span>
              </h1>
              <p className="flex items-center justify-center gap-1.5 font-text text-sm text-ink-soft sm:justify-start">
                <MailIcon className="size-4 shrink-0" />
                <span className="truncate">{user.email}</span>
              </p>
              <ul className="flex flex-wrap justify-center gap-2 pt-1 sm:justify-start">
                <li className="inline-flex items-center gap-1.5 rounded-sm bg-surface-2 px-2 py-1 text-[0.8rem] text-ink-soft">
                  <span className={`size-2 rounded-full ${status.dot}`} aria-hidden />
                  {status.label}
                </li>
                {user.joinedAt && (
                  <li className="rounded-sm bg-surface-2 px-2 py-1 text-[0.8rem] text-ink-soft">
                    Gia nhập <span className="font-mono text-ink">{user.joinedAt}</span>
                  </li>
                )}
                <li className="rounded-sm bg-surface-2 px-2 py-1 text-[0.8rem] text-ink-soft">🏆 {level.title}</li>
              </ul>
            </div>

            <div className="flex w-full gap-2 sm:w-auto sm:flex-col">
              <Link href="/upload" className="btn btn-primary btn-shine flex-1">
                <UploadIcon className="size-[18px]" />
                Up meme
              </Link>
              <button type="button" className="btn flex-1" disabled title="Sắp có">
                Sửa hồ sơ
              </button>
            </div>
          </div>

          <div className="mt-7 space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-display font-bold">
                Còn <span className="font-mono text-gold">{level.nextLevelXp - level.xp} XP</span> nữa lên Lv.{level.level + 1}
              </span>
              <span className="font-mono tabular-nums text-ink-muted">
                {level.xp}/{level.nextLevelXp}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Tiến độ lên cấp"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-3 overflow-hidden rounded-full bg-surface-2 ring-1 ring-line"
            >
              <div className="shine h-full rounded-full bg-linear-to-r from-gold-deep via-gold to-gold-bright" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
