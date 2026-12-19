import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/api/endpoint";
import type { CurrentUser } from "@/features/auth/types/api";

/** The authoritative check: proxy.ts only sees that a cookie exists, not that it is still valid. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  return user;
}
