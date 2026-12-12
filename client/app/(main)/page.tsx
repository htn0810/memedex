import { DogCatChase } from "@/components/home/DogCatChase";
import { HomeHero } from "@/components/home/HomeHero";
import { MemeFeed } from "@/components/home/MemeFeed";
import { MoodTiles } from "@/components/home/MoodTiles";
import { Ticker } from "@/components/home/Ticker";
import { TopWeek } from "@/components/home/TopWeek";
import { UploadTile } from "@/components/home/UploadTile";
import { mockMemes, mockMoods, mockStats, mockTicker, mockTopWeek, mockTrending } from "./_mock";

export default function HomePage() {
  return (
    <>
      <main className="relative mx-auto max-w-[1180px] space-y-14 px-4 pb-44 pt-8 sm:px-8 sm:pt-12">
        {/* Ambient glow */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px]">
          <span className="glow left-[10%] top-10 size-80 bg-primary/20" />
          <span className="glow right-[5%] top-40 size-72 bg-gold/15 [animation-delay:-7s]" />
        </div>

        <HomeHero stats={mockStats} trending={mockTrending} />
        <Ticker items={mockTicker} />
        <UploadTile />
        <MoodTiles moods={mockMoods} />
        <MemeFeed memes={mockMemes} />
        <TopWeek top={mockTopWeek} />

        <footer className="text-center font-text text-[0.75rem] text-ink-muted/70">
          MemeDex · làm bởi hội yêu mèo · GIF từ{" "}
          <a href="https://giphy.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
            GIPHY
          </a>
        </footer>
      </main>

      <DogCatChase />
    </>
  );
}
