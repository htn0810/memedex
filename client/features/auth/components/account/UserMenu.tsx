import Link from "next/link";
import type { CurrentUser } from "@/features/auth/types/api";

export function UserMenu({ user }: { user: CurrentUser }) {
  const initial = user.displayName.trim().charAt(0).toUpperCase() || "?";

  return (
    <Link
      href="/me"
      title={user.email}
      className="group flex items-center justify-center gap-2.5 rounded-sm py-1.5 transition-colors hover:bg-rail-hover/60
                 focus-visible:outline-2 focus-visible:outline-primary lg:justify-start lg:px-2"
    >
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-display text-base font-bold text-ink ring-2 ring-transparent
                   transition-[transform,box-shadow] duration-150 group-hover:-rotate-6 group-hover:scale-110 group-hover:ring-gold"
      >
        {initial}
      </span>
      <span className="hidden min-w-0 lg:block">
        <span className="block truncate text-sm font-semibold text-ink">{user.displayName}</span>
        <span className="block truncate text-xs text-ink-muted">{user.email}</span>
      </span>
      <span className="sr-only lg:hidden">Trang của tui: {user.displayName}</span>
    </Link>
  );
}
