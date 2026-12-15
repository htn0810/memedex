"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { logoutSession } from "@/features/auth/api/endpoint";

export async function signOut() {
  const jar = await cookies();
  const refreshToken = jar.get("refresh_token")?.value;
  const origin = (await headers()).get("origin");

  if (refreshToken && origin) {
    const result = await logoutSession(refreshToken, origin);
    // Clear local cookies anyway: the user asked to leave, and the session expires on its own.
    if (!result.ok) console.warn(`[auth] backend logout failed: ${result.problem.code}`);
  }

  jar.delete("access_token");
  jar.delete("refresh_token");
  redirect("/");
}
