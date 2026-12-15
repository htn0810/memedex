import Link from "next/link";
import type { ReactNode } from "react";
import { PRIMARY_NAV_ITEMS, type NavItem } from "@/components/layout/navItems";

type BottomNavProps = {
  currentHref: string;
  /** Trailing <li> cells ("Đăng nhập", or "Của tui" + "Đăng xuất"), supplied by the app layer so shared layout never imports a feature. */
  account: ReactNode;
  className?: string;
};

export function BottomNav({ currentHref, account, className = "" }: BottomNavProps) {
  return (
    <nav aria-label="Chính" className={`border-t border-rail-line bg-rail ${className}`}>
      <ul className="grid h-16 auto-cols-fr grid-flow-col">
        {PRIMARY_NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <BottomNavLink {...item} current={item.href === currentHref} />
          </li>
        ))}
        {account}
      </ul>
    </nav>
  );
}

export function BottomNavLink({ href, label, icon, current = false }: NavItem & { current?: boolean }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className="group flex h-full flex-col items-center justify-center gap-0.5 text-[0.7rem] text-ink-muted aria-[current=page]:text-ink"
    >
      <span className="group-aria-[current=page]:text-gold">{icon}</span>
      {label}
    </Link>
  );
}
