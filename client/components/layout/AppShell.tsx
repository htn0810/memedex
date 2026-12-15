import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/BottomNav";
import { SideNav } from "@/components/layout/SideNav";

type AppShellProps = {
  /** Static for now; the logic task derives it from usePathname() in a small client component. */
  currentHref: string;
  sideAccount: ReactNode;
  bottomAccount: ReactNode;
  children: ReactNode;
};

export function AppShell({ currentHref, sideAccount, bottomAccount, children }: AppShellProps) {
  return (
    <>
      <SideNav currentHref={currentHref} account={sideAccount} className="fixed inset-y-0 left-0 z-20 hidden md:flex" />
      <div className="overflow-x-clip md:pl-16 lg:pl-[190px]">{children}</div>
      <BottomNav currentHref={currentHref} account={bottomAccount} className="fixed inset-x-0 bottom-0 z-20 md:hidden" />
    </>
  );
}
