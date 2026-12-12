import { GIFS, type Gif } from "@/lib/gifs";

/**
 * Fake data for the home page. Shapes are what the meme/search services are expected to return,
 * except `media`: today a GIPHY GIF, later the meme's own image from object storage.
 */

export type MemeSummary = {
  id: string;
  title: string;
  /** Text OCR found in the image; what search matches on. */
  ocrText: string;
  media: Gif;
  aspect: "square" | "portrait" | "landscape";
  owner: string;
  views: number;
  reactions: number;
  tags: string[];
  isHot?: boolean;
  uploadedAgo: string;
};

export type TrendingTag = { label: string; searches: number };

export type Mood = { label: string; caption: string; media: Gif; query: string };

export type HomeStats = { memes: number; online: number; searchedToday: number };

export const mockStats: HomeStats = { memes: 12_345, online: 706, searchedToday: 48_210 };

export const mockTrending: TrendingTag[] = [
  { label: "huh", searches: 9_812 },
  { label: "mèo khóc", searches: 7_430 },
  { label: "chipi chipi chapa chapa", searches: 6_901 },
  { label: "cạn lời", searches: 5_204 },
  { label: "sus", searches: 4_877 },
  { label: "maxwell", searches: 3_390 },
  { label: "ét o ét", searches: 2_915 },
];

export const mockTicker = [
  "HUH?",
  "MEOW MEOW",
  "CHIPI CHIPI CHAPA CHAPA",
  "ét o ét",
  "ko phải dạng vừa đâu",
  "cạn lời thực sự",
  "u là trời",
  "flex nhẹ cái meme",
];

export const mockMoods: Mood[] = [
  { label: "Cạn lời", caption: "khi sếp nhắn 11h đêm", media: GIFS.huhCat, query: "huh" },
  { label: "Khóc ròng", caption: "deadline dí sát nút", media: GIFS.bananaCat, query: "mèo khóc" },
  { label: "Quẩy", caption: "cuối tuần rồi nè", media: GIFS.chipiCat, query: "chipi chapa" },
  { label: "Nghi ngờ", caption: "nhỏ bạn bảo đang ôn bài", media: GIFS.susCat, query: "sus" },
];

export const mockMemes: MemeSummary[] = [
  {
    id: "m-001",
    title: "Khi crush rep tin nhắn sau 3 ngày",
    ocrText: "HUH?",
    media: GIFS.huhCat,
    aspect: "square",
    owner: "meobeo.2k3",
    views: 128_400,
    reactions: 9_210,
    tags: ["huh", "crush", "cạn lời"],
    isHot: true,
    uploadedAgo: "2 giờ trước",
  },
  {
    id: "m-002",
    title: "Lương về rồi đi hết trong 1 nốt nhạc",
    ocrText: "tiền ơi đi đâu đó",
    media: GIFS.bananaCat,
    aspect: "portrait",
    owner: "anh_ba_khia",
    views: 98_020,
    reactions: 7_788,
    tags: ["mèo khóc", "lương", "chuối"],
    isHot: true,
    uploadedAgo: "5 giờ trước",
  },
  {
    id: "m-003",
    title: "Maxwell xoay vòng vòng khi nghe tin được nghỉ lễ",
    ocrText: "nghỉ lễ 5 ngày",
    media: GIFS.maxwellCat,
    aspect: "landscape",
    owner: "maxwell.fanclub",
    views: 64_550,
    reactions: 4_102,
    tags: ["maxwell", "nghỉ lễ"],
    uploadedAgo: "hôm qua",
  },
  {
    id: "m-004",
    title: "Ok fine, tui ổn mà 👍",
    ocrText: "tui ổn",
    media: GIFS.thumbsUpCat,
    aspect: "square",
    owner: "gau_gau_ko_phai_meo",
    views: 51_300,
    reactions: 3_980,
    tags: ["ổn", "cười trong nước mắt"],
    uploadedAgo: "hôm qua",
  },
  {
    id: "m-005",
    title: "Mẹ hỏi điểm thi, mình:",
    ocrText: "hehe",
    media: GIFS.smileCat,
    aspect: "portrait",
    owner: "hocsinh.cuoi.cap",
    views: 47_880,
    reactions: 3_510,
    tags: ["điểm thi", "cười trừ"],
    uploadedAgo: "2 ngày trước",
  },
  {
    id: "m-006",
    title: "Dev lúc 3h sáng fix bug production",
    ocrText: "it works on my machine",
    media: GIFS.typingCat,
    aspect: "landscape",
    owner: "senior.meo.dev",
    views: 44_120,
    reactions: 3_377,
    tags: ["dev", "bug", "deadline"],
    isHot: true,
    uploadedAgo: "2 ngày trước",
  },
  {
    id: "m-007",
    title: "Chipi chipi chapa chapa dubi dubi daba daba",
    ocrText: "chipi chipi chapa chapa",
    media: GIFS.chipiCat,
    aspect: "square",
    owner: "dubi.daba",
    views: 40_009,
    reactions: 2_904,
    tags: ["chipi chapa", "nhảy"],
    uploadedAgo: "3 ngày trước",
  },
  {
    id: "m-008",
    title: "Nghe đứa bạn kể chuyện tình cũ",
    ocrText: "trời ơi cười xỉu",
    media: GIFS.laughCat,
    aspect: "portrait",
    owner: "hong.drama.247",
    views: 35_670,
    reactions: 2_511,
    tags: ["cười xỉu", "drama"],
    uploadedAgo: "3 ngày trước",
  },
  {
    id: "m-009",
    title: "Thứ 2 đầu tuần mở mắt ra",
    ocrText: "ko muốn đi làm đâu",
    media: GIFS.sadKitten,
    aspect: "square",
    owner: "meo.luoi.biet",
    views: 30_210,
    reactions: 2_098,
    tags: ["thứ 2", "buồn"],
    uploadedAgo: "4 ngày trước",
  },
  {
    id: "m-010",
    title: "Khi thấy giá trà sữa tăng thêm 5k",
    ocrText: "AAAAAAAA",
    media: GIFS.screamCat,
    aspect: "landscape",
    owner: "tra.sua.full.topping",
    views: 27_440,
    reactions: 1_876,
    tags: ["hét", "trà sữa"],
    uploadedAgo: "5 ngày trước",
  },
  {
    id: "m-011",
    title: "Hai đứa cùng trốn học được thành công",
    ocrText: "deal",
    media: GIFS.handshakeCats,
    aspect: "square",
    owner: "partner.in.crime",
    views: 22_905,
    reactions: 1_450,
    tags: ["bắt tay", "đồng bọn"],
    uploadedAgo: "1 tuần trước",
  },
  {
    id: "m-012",
    title: "Chào buổi sáng các tình iu",
    ocrText: "hí lô",
    media: GIFS.politeCat,
    aspect: "portrait",
    owner: "meo.lich.su",
    views: 18_760,
    reactions: 1_203,
    tags: ["chào", "lịch sự"],
    uploadedAgo: "1 tuần trước",
  },
];

/** Top 3 of the week, by reactions. */
export const mockTopWeek: MemeSummary[] = [...mockMemes].sort((a, b) => b.reactions - a.reactions).slice(0, 3);
