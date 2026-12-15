import Link from "next/link";
import { GifSticker } from "@/components/ui/GifSticker";
import { GIFS } from "@/lib/gifs";

export function ProfileMemesEmpty() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl bg-wash px-6 py-12 text-center">
      <GifSticker gif={GIFS.typingCat} bubble="đang đợi bạn nè" tone="primary" sizeClass="size-24" eager={false} />
      <p className="font-display text-lg font-bold">Kho meme của bạn còn trống trơn</p>
      <p className="max-w-sm font-text text-sm text-ink-muted">Up meme đầu tiên để mở khoá huy hiệu 🐣 và bắt đầu cày XP nha.</p>
      <Link href="/upload" className="btn btn-primary btn-shine">Up meme đầu tiên</Link>
    </div>
  );
}
