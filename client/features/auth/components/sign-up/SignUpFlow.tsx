"use client";

import { useActionState, useState } from "react";
import { signUp } from "@/features/auth/actions/sign-up";
import { CheckEmailCard } from "@/features/auth/components/sign-up/CheckEmailCard";
import { SignUpForm } from "@/features/auth/components/sign-up/SignUpForm";

export function SignUpFlow() {
  // A Link to /auth/sign-up keeps this client state (same route), so "start over" remounts the attempt instead.
  const [attempt, setAttempt] = useState(0);
  return <SignUpAttempt key={attempt} onRestart={() => setAttempt((n) => n + 1)} />;
}

function SignUpAttempt({ onRestart }: { onRestart: () => void }) {
  const [state, action, pending] = useActionState(signUp, { status: "idle" });

  if (state.status === "registered") {
    // Rendered in place, not a redirect to ?email=…, to keep the address out of URLs and history.
    return <CheckEmailCard email={state.email} onRestart={onRestart} />;
  }

  const failed = state.status === "error" ? state : undefined;
  return <SignUpForm action={action} pending={pending} problem={failed?.problem} defaultValues={failed?.values} />;
}
