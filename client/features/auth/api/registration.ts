import "server-only";
import { postJson } from "@/features/auth/api/client";
import type { RegisterRequest, RegistrationResponse } from "@/features/auth/types/api";

export function registerAccount(request: RegisterRequest) {
  return postJson<RegistrationResponse, keyof RegisterRequest>("/auth/register", request);
}

export function verifyEmailToken(token: string) {
  return postJson<void>("/auth/verify-email", { token });
}

/** Always 202 for a well-formed email, whether or not an account exists. */
export function resendVerificationEmail(email: string) {
  return postJson<void>("/auth/verify-email/resend", { email });
}
