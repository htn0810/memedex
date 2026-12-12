import type { ReactNode } from "react";
import { HomeIcon } from "@/components/icons/HomeIcon";
import { SearchIcon } from "@/components/icons/SearchIcon";
import { TrophyIcon } from "@/components/icons/TrophyIcon";
import { UploadIcon } from "@/components/icons/UploadIcon";
import { UserIcon } from "@/components/icons/UserIcon";

export type NavItem = { href: string; label: string; icon: ReactNode };

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Trang chủ", icon: <HomeIcon className="size-[22px]" /> },
  { href: "/search", label: "Tìm meme", icon: <SearchIcon className="size-[22px]" /> },
  { href: "/upload", label: "Tải lên", icon: <UploadIcon className="size-[22px]" /> },
  { href: "/top", label: "Top meme", icon: <TrophyIcon className="size-[22px]" /> },
  { href: "/me", label: "Của tui", icon: <UserIcon className="size-[22px]" /> },
];
