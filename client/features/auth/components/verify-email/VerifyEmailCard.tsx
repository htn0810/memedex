"use client";

import { useActionState } from "react";
import { verifyEmail } from "@/features/auth/actions/verify-email";
import { AuthCard } from "@/features/auth/components/shared/AuthCard";
import { AuthLink } from "@/features/auth/components/shared/AuthLink";
import { AUTH_PROBLEM_MESSAGES } from "@/features/auth/messages";
import { InvalidVerificationLinkCard } from "@/features/auth/components/verify-email/InvalidVerificationLinkCard";
import { MailCheckIcon } from "@/components/icons/MailCheckIcon";
import { Alert } from "@/components/ui/Alert";
import { GifSticker } from "@/components/ui/GifSticker";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { GIFS } from "@/lib/gifs";

/**
 * Activation needs a click on purpose: mail scanners (Outlook Safe Links, Gmail prefetch) open links
 * before the user does, and a page that verified on load would let them burn the one-time token.
 */
export function VerifyEmailCard({ token }: { token: string }) {
  const [state, action, pending] = useActionState(verifyEmail, { status: "idle" });
  const problem = state.status === "error" ? state.problem : undefined;

  if (problem?.code === "invalid_verification_token") {
    return <InvalidVerificationLinkCard />;
  }
  const message = problem ? AUTH_PROBLEM_MESSAGES[problem.code] : undefined;

  return (
    <AuthCard
      mascot={<GifSticker gif={GIFS.handshakeCats} bubble="Gần xong rồi!" tone="primary" />}
      title={
        <>
          Kích hoạt <span className="text-shimmer">tài khoản</span>
        </>
      }
      footer={
        <>
          Đã kích hoạt rồi? <AuthLink href="/auth/sign-in">Đăng nhập</AuthLink>
        </>
      }
    >
      <div className="stagger space-y-5 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-xl bg-surface-2 text-gold">
          <MailCheckIcon className="size-8" />
        </span>
        <p className="font-text text-[0.95rem] leading-relaxed text-ink/85">
          Bấm nút bên dưới để xác nhận email và bắt đầu dùng MemeDex.
        </p>

        {message && (
          <div className="text-left">
            <Alert title={message.title}>{message.detail}</Alert>
          </div>
        )}

        <form action={action}>
          <input type="hidden" name="token" value={token} />
          <SubmitButton label="Kích hoạt tài khoản" pendingLabel="Đang kích hoạt…" pending={pending} />
        </form>
      </div>
    </AuthCard>
  );
}
