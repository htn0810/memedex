import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/layout/BrandMark";
import { NAV_ITEMS } from "@/components/layout/navItems";

type SideNavProps = {
  currentHref: string;
  /** Sign-in button or the signed-in user; supplied by the app layer so shared layout never imports a feature. */
  account: ReactNode;
  className?: string;
};

export function SideNav({ currentHref, account, className = "" }: SideNavProps) {
  return (
    <aside className={`w-16 flex-col border-r border-rail-line bg-rail py-2 lg:w-[190px] ${className}`}>
      <div className="flex h-16 items-center justify-center lg:justify-start lg:px-5">
        <BrandMark className="hidden lg:inline-flex" />
        <Link href="/" aria-label="MemeDex, về trang chủ" className="font-display text-2xl font-bold text-gold lg:hidden">
          m
        </Link>
      </div>

      <nav aria-label="Chính" className="mt-2">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={item.href === currentHref ? "page" : undefined}
                className="group flex h-12 items-center justify-center gap-3 text-ink-muted transition-colors duration-150 hover:bg-rail-hover/60 hover:text-ink
                           aria-[current=page]:bg-rail-hover aria-[current=page]:text-ink lg:justify-start lg:pl-5 lg:pr-4"
              >
                <span className="grid size-7 place-items-center transition-transform group-hover:-rotate-12 group-hover:scale-110 group-aria-[current=page]:text-gold">
                  {item.icon}
                </span>
                <span className="hidden truncate lg:inline">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto px-2.5 pb-2">
        {account}
      </div>
    </aside>
  );
}
