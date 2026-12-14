"use server";

import { redirect } from "next/navigation";
import { verifyEmailToken } from "@/features/auth/api/registration";
import { readString } from "@/features/auth/actions/form-data";
import type { VerifyEmailState } from "@/features/auth/types/form-state";

export async function verifyEmail(_previous: VerifyEmailState, formData: FormData): Promise<VerifyEmailState> {
  const token = readString(formData, "token");
  if (!token) {
    return {
      status: "error",
      problem: { type: "urn:memedex:problem:invalid_verification_token", title: "Invalid verification link", status: 400, code: "invalid_verification_token" },
    };
  }

  const result = await verifyEmailToken(token);
  if (!result.ok) {
    return { status: "error", problem: result.problem };
  }
  // Outside any try/catch: redirect() works by throwing. Lands on a clean URL, without the token.
  redirect("/auth/sign-in?verified=1");
}
