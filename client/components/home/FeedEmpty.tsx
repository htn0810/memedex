import Link from "next/link";
import { GifSticker } from "@/components/ui/GifSticker";
import { GIFS } from "@/lib/gifs";

export function FeedEmpty() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl bg-wash px-6 py-12 text-center">
      <GifSticker gif={GIFS.sadKitten} bubble="ko có gì hết trơn" sizeClass="size-24" />
      <p className="font-display text-lg font-bold">Chưa có meme nào ở đây</p>
      <p className="max-w-sm font-text text-sm text-ink-muted">Làm người đầu tiên up meme mèo đi, cả server đang chờ bạn đó.</p>
      <Link href="/upload" className="btn btn-primary btn-shine">Up meme đầu tiên</Link>
    </div>
  );
}
