import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons/ArrowLeftIcon";
import { BrandMark } from "@/components/layout/BrandMark";

export default function AuthLayout({ children }: LayoutProps<"/auth">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-16 items-center justify-between px-4 sm:px-6">
        <BrandMark />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-sm text-ink-muted transition-colors hover:bg-rail-hover hover:text-ink"
        >
          <ArrowLeftIcon className="size-4" />
          Về trang chủ
        </Link>
      </header>

      <main className="relative flex flex-1 items-start justify-center overflow-hidden px-4 pb-16 pt-4 sm:items-center sm:pt-0">
        {/* Ambient glow behind the card: gold top-left, purple bottom-right. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <span className="glow left-1/2 top-1/3 size-72 -translate-x-[110%] bg-gold/15" />
          <span className="glow bottom-1/4 left-1/2 size-80 translate-x-[10%] bg-primary/20 [animation-delay:-7s]" />
        </div>
        {children}
      </main>

      <footer className="pb-4 text-center font-text text-[0.75rem] text-ink-muted/70">
        GIF từ{" "}
        <a href="https://giphy.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
          GIPHY
        </a>
      </footer>
    </div>
  );
}
