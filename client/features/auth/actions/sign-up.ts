"use server";

import { registerAccount } from "@/features/auth/api/registration";
import { readString } from "@/features/auth/actions/form-data";
import type { SignUpState } from "@/features/auth/types/form-state";
import { validateRegister } from "@/features/auth/validation";

export async function signUp(_previous: SignUpState, formData: FormData): Promise<SignUpState> {
  const input = {
    displayName: readString(formData, "displayName").trim(),
    // @Email rejects surrounding spaces, and autofill sometimes adds one.
    email: readString(formData, "email").trim(),
    password: readString(formData, "password"),
  };
  const values = { displayName: input.displayName, email: input.email };

  const invalid = validateRegister(input);
  if (invalid) {
    return { status: "error", problem: invalid, values };
  }

  const result = await registerAccount(input);
  if (!result.ok) {
    return { status: "error", problem: result.problem, values };
  }
  return { status: "registered", email: result.data.email };
}
