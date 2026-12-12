import Link from "next/link";
import { NAV_ITEMS } from "@/components/layout/navItems";

type BottomNavProps = {
  currentHref: string;
  className?: string;
};

export function BottomNav({ currentHref, className = "" }: BottomNavProps) {
  return (
    <nav aria-label="Chính" className={`border-t border-rail-line bg-rail ${className}`}>
      <ul className="grid h-16 grid-cols-5">
        {NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={item.href === currentHref ? "page" : undefined}
              className="group flex h-full flex-col items-center justify-center gap-0.5 text-[0.7rem] text-ink-muted aria-[current=page]:text-ink"
            >
              <span className="group-aria-[current=page]:text-gold">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
