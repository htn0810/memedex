import type { Metadata } from "next";
import { Be_Vietnam_Pro, Chakra_Petch, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const chakra = Chakra_Petch({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-chakra",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  weight: ["400", "500", "600"],
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MemeDex",
    template: "%s · MemeDex",
  },
  description: "Thư viện meme Việt, tìm theo chữ trong ảnh",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${chakra.variable} ${beVietnam.variable} ${jetbrains.variable} h-full`}
    >
      <body className="min-h-full">
        <div aria-hidden className="stars" />
        <div className="relative z-10 flex min-h-dvh flex-col">{children}</div>
      </body>
    </html>
  );
}
