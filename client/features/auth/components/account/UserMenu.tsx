import type { CurrentUser } from "@/features/auth/types/api";

export function UserMenu({ user }: { user: CurrentUser }) {
  const initial = user.displayName.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="flex items-center justify-center gap-2.5 rounded-sm py-1.5 lg:justify-start lg:px-2" title={user.email}>
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-display text-base font-bold text-ink"
      >
        {initial}
      </span>
      <span className="hidden min-w-0 lg:block">
        <span className="block truncate text-sm font-semibold text-ink">{user.displayName}</span>
        <span className="block truncate text-xs text-ink-muted">{user.email}</span>
      </span>
      <span className="sr-only lg:hidden">Đã đăng nhập: {user.displayName}</span>
    </div>
  );
}
