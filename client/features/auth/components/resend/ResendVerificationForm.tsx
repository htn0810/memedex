"use client";

import { AUTH_PROBLEM_MESSAGES, fieldErrorMessages } from "@/features/auth/messages";
import { useResendVerification } from "@/features/auth/hooks/useResendVerification";
import { MailIcon } from "@/components/icons/MailIcon";
import { Alert } from "@/components/ui/Alert";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { AUTH_LIMITS } from "@/features/auth/types/api";

export function ResendVerificationForm({ idPrefix = "resend" }: { idPrefix?: string }) {
  const { state, action, pending, cooldown } = useResendVerification();
  const problem = state.status === "error" ? state.problem : undefined;
  const fieldErrors = problem?.code === "validation_failed" ? fieldErrorMessages(problem.errors) : {};
  const message = problem && problem.code !== "validation_failed" ? AUTH_PROBLEM_MESSAGES[problem.code] : undefined;

  return (
    <div className="space-y-4 text-left">
      {state.status === "sent" && (
        <Alert tone="success" title="Đã gửi link mới">
          Nếu email này đã đăng ký và chưa kích hoạt, link mới sẽ tới trong vài phút.
        </Alert>
      )}
      {message && <Alert title={message.title}>{message.detail}</Alert>}

      <form action={action} className="space-y-4" noValidate>
        <Field
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          label="Email đã đăng ký"
          autoComplete="email"
          placeholder="ban@vidu.com"
          required
          maxLength={AUTH_LIMITS.emailMax}
          disabled={pending}
          icon={<MailIcon />}
          error={fieldErrors.email}
        />
        <SubmitButton
          label={cooldown > 0 ? `Gửi lại sau ${cooldown}s` : "Gửi link xác nhận mới"}
          pendingLabel="Đang gửi…"
          pending={pending}
          disabled={cooldown > 0}
        />
      </form>
    </div>
  );
}
