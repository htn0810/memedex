"use server";

import { resendVerificationEmail } from "@/features/auth/api/registration";
import { readString } from "@/features/auth/actions/form-data";
import type { ResendState } from "@/features/auth/types/form-state";
import { validateEmail } from "@/features/auth/validation";

export async function resendVerification(_previous: ResendState, formData: FormData): Promise<ResendState> {
  const email = readString(formData, "email").trim();

  const invalid = validateEmail(email);
  if (invalid) {
    return { status: "error", problem: invalid };
  }

  const result = await resendVerificationEmail(email);
  if (!result.ok) {
    return { status: "error", problem: result.problem };
  }
  return { status: "sent", sentAt: Date.now() };
}
