"use client";

import { useActionState } from "react";
import { signIn } from "@/features/auth/actions/sign-in";
import { SignInForm } from "@/features/auth/components/sign-in/SignInForm";

export function SignInFlow({ notice }: { notice?: "verified" }) {
  const [state, action, pending] = useActionState(signIn, { status: "idle" });
  const failed = state.status === "error" ? state : undefined;

  return (
    <SignInForm
      action={action}
      pending={pending}
      problem={failed?.problem}
      defaultEmail={failed?.email}
      notice={notice}
    />
  );
}
