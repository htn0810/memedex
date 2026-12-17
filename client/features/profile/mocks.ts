import type { CurrentUser } from "@/features/auth/types/api";

/**
 * Fake data for /me. `user` matches GET /auth/me; everything else (joinedAt, stats, level, badges)
 * has no backend yet and is a guess at what the meme service will return.
 */

/** `joinedAt` is absent until GET /auth/me returns the account creation date. */
export type ProfileUser = CurrentUser & { joinedAt?: string };

export type ProfileStats = { uploads: number; views: number; reactions: number; saved: number };

export type ProfileLevel = { level: number; title: string; xp: number; nextLevelXp: number };

export type ProfileBadge = { id: string; emoji: string; label: string; hint: string; unlocked: boolean };

export const mockProfileUser: ProfileUser = {
  userId: "5f1c2b9e-1d3a-4c55-9a77-2b3c4d5e6f70",
  email: "meobeo.2k3@gmail.com",
  displayName: "Mèo Béo 2k3",
  status: "ACTIVE",
  joinedAt: "03/2026",
};

export const mockLongProfileUser: ProfileUser = {
  ...mockProfileUser,
  email: "anh.ba.khia.chuyen.suu.tam.meme.cuc.ky.dai@vidu-email-rat-dai.com",
  displayName: "Anh Ba Khía hài vl ko đỡ nổi",
};

export const mockProfileStats: ProfileStats = { uploads: 42, views: 128_904, reactions: 9_317, saved: 87 };

export const mockEmptyProfileStats: ProfileStats = { uploads: 0, views: 0, reactions: 0, saved: 0 };

export const mockProfileLevel: ProfileLevel = { level: 7, title: "Trùm lượm meme", xp: 340, nextLevelXp: 500 };

export const mockNewbieLevel: ProfileLevel = { level: 1, title: "Tân binh hóng hớt", xp: 0, nextLevelXp: 100 };

export const mockProfileBadges: ProfileBadge[] = [
  { id: "first-upload", emoji: "🐣", label: "Meme đầu đời", hint: "Up meme đầu tiên", unlocked: true },
  { id: "hot", emoji: "🔥", label: "Lên hot", hint: "Có 1 meme lọt tab Đang hot", unlocked: true },
  { id: "searcher", emoji: "🔍", label: "Thánh tìm", hint: "Tìm 100 lần ko cần dấu", unlocked: true },
  { id: "teencode", emoji: "🤙", label: "Pro teencode", hint: "Tìm ra meme bằng teencode", unlocked: true },
  { id: "viral", emoji: "🚀", label: "Viral vl", hint: "1 meme đạt 100K lượt xem", unlocked: false },
  { id: "collector", emoji: "👑", label: "Chúa tể meme", hint: "Up đủ 100 meme", unlocked: false },
];
