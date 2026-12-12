import Link from "next/link";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="MemeDex, về trang chủ"
      className={`inline-flex items-baseline font-display text-2xl font-bold tracking-tight ${className}`}
    >
      <span>meme</span>
      <span className="text-gold">dex</span>
    </Link>
  );
}
