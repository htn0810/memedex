import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons/ArrowRightIcon";
import { UploadIcon } from "@/components/icons/UploadIcon";
import { GifImage } from "@/components/ui/GifImage";
import { GIFS } from "@/lib/gifs";

export function UploadTile() {
  return (
    <Link
      href="/upload"
      className="group relative flex items-center gap-4 overflow-hidden rounded-xl bg-gold px-5 py-4 text-gold-ink transition-[filter,transform] duration-150 hover:-translate-y-0.5 hover:brightness-105 sm:px-6"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-gold-ink/10 transition-transform group-hover:-rotate-12 group-hover:scale-110">
        <UploadIcon className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-bold leading-tight sm:text-xl">Có meme xịn? Up liền tay!</span>
        <span className="block font-text text-sm opacity-80">Máy bạn tự đọc chữ trong ảnh, ko gửi ảnh gốc lên server đâu.</span>
      </span>
      <span className="relative hidden size-16 shrink-0 overflow-hidden rounded-lg ring-2 ring-gold-ink/20 sm:block">
        <GifImage gif={GIFS.typingCat} decorative className="size-full object-cover" />
      </span>
      <ArrowRightIcon className="size-6 shrink-0 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}
