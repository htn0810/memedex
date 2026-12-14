"use client";

import { AUTH_PROBLEM_MESSAGES } from "@/features/auth/messages";
import { useResendVerification } from "@/features/auth/hooks/useResendVerification";

/** Without this, a user who never verified and signs up again bounces between 409 and email_not_verified. */
export function ResendVerificationLink({ email }: { email: string }) {
  const { state, action, pending } = useResendVerification();

  if (state.status === "sent") {
    return (
      <span role="status" className="mt-1.5 block">
        Đã gửi lại link xác nhận tới email này, check mail nha.
      </span>
    );
  }

  return (
    <form action={action} className="mt-1.5">
      <input type="hidden" name="email" value={email} />
      <button
        type="submit"
        disabled={pending}
        className="font-display font-bold text-ink underline decoration-gold/50 decoration-2 underline-offset-4 transition-colors hover:decoration-gold disabled:opacity-60"
      >
        {pending ? "Đang gửi…" : "Chưa nhận mail xác nhận? Gửi lại"}
      </button>
      {state.status === "error" && (
        <span role="alert" className="mt-1 block text-danger">
          {AUTH_PROBLEM_MESSAGES[state.problem.code].title}
        </span>
      )}
    </form>
  );
}
