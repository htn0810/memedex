import "server-only";
import {getJson, postJson} from "@/features/auth/api/client";
import type {
  CurrentUser,
  LoginRequest,
  RegisterRequest,
  RegistrationResponse,
  SignInResponse
} from "@/features/auth/types/api";
import {cache} from "react";
import {cookies} from "next/headers";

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

export function loginWithEmailPassword(request: LoginRequest) {
  return postJson<SignInResponse, keyof LoginRequest>("/auth/login", request)
}

/** The backend checks Origin (CSRF) and reads the refresh cookie, so both are forwarded from the browser's request. */
export function logoutSession(refreshToken: string, origin: string) {
  return postJson<void>("/auth/refresh/logout", undefined, {
    Cookie: `refresh_token=${refreshToken}`,
    Origin: origin,
  });
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return null;

  const result = await getJson<CurrentUser>("/auth/me", token);
  return result.ok ? result.data : null;
});