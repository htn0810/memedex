import type { ReactNode } from "react";
import { HomeIcon } from "@/components/icons/HomeIcon";
import { SearchIcon } from "@/components/icons/SearchIcon";
import { TrophyIcon } from "@/components/icons/TrophyIcon";
import { UploadIcon } from "@/components/icons/UploadIcon";
import { UserIcon } from "@/components/icons/UserIcon";

export type NavItem = { href: string; label: string; icon: ReactNode };

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Trang chủ", icon: <HomeIcon className="size-[22px]" /> },
  { href: "/search", label: "Tìm meme", icon: <SearchIcon className="size-[22px]" /> },
  { href: "/upload", label: "Tải lên", icon: <UploadIcon className="size-[22px]" /> },
  { href: "/top", label: "Top meme", icon: <TrophyIcon className="size-[22px]" /> },
];

/** Bottom nav swaps this slot for "Đăng nhập" when signed out. */
export const ME_NAV_ITEM: NavItem = { href: "/me", label: "Của tui", icon: <UserIcon className="size-[22px]" /> };

export const NAV_ITEMS: NavItem[] = [...PRIMARY_NAV_ITEMS, ME_NAV_ITEM];
