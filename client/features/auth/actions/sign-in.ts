"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readString } from "@/features/auth/actions/form-data";
import { loginWithEmailPassword } from "@/features/auth/api/endpoint";
import { safeNextPath } from "@/features/auth/next-path";
import { toSession, writeSession } from "@/features/auth/session";
import type { SignInState } from "@/features/auth/types/form-state";
import { validateSignIn } from "@/features/auth/validation";

export async function signIn(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const input = {
    email: readString(formData, "email").trim(),
    password: readString(formData, "password"),
  };

  const invalid = validateSignIn(input);
  if (invalid) return { status: "error", problem: invalid, email: input.email };

  const result = await loginWithEmailPassword(input);
  if (!result.ok) return { status: "error", problem: result.problem, email: input.email };

  const session = toSession(result);
  if (!session) return { status: "error", problem: { code: "unavailable" }, email: input.email };

  writeSession(await cookies(), session);
  redirect(safeNextPath(readString(formData, "next")));
}
