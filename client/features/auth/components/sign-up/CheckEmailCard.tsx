"use client";

import Link from "next/link";
import { GifSticker } from "@/components/ui/GifSticker";
import { GIFS } from "@/lib/gifs";
import { AuthCard } from "@/features/auth/components/shared/AuthCard";
import { AuthLink } from "@/features/auth/components/shared/AuthLink";
import { AUTH_PROBLEM_MESSAGES } from "@/features/auth/messages";
import { useResendVerification } from "@/features/auth/hooks/useResendVerification";
import { MailCheckIcon } from "@/components/icons/MailCheckIcon";
import { Alert } from "@/components/ui/Alert";

type CheckEmailCardProps = {
  email: string;
  /** Preview only: render the "sent again" state without calling the API. */
  resent?: boolean;
  /** Absent in the static preview, which falls back to a link. */
  onRestart?: () => void;
};

export function CheckEmailCard({ email, resent = false, onRestart }: CheckEmailCardProps) {
  const { state, action, pending, cooldown } = useResendVerification();
  const sent = resent || state.status === "sent";
  const problem = state.status === "error" ? AUTH_PROBLEM_MESSAGES[state.problem.code] : undefined;

  return (
    <AuthCard
      mascot={<GifSticker gif={GIFS.hiCat} bubble="Check mail nha" tone="gold" />}
      title={
        <>
          Kiểm tra <span className="text-shimmer">hộp thư</span>
        </>
      }
      footer={
        <>
          Nhầm email?{" "}
          {onRestart ? (
            <button
              type="button"
              onClick={onRestart}
              className="font-display font-bold text-ink underline decoration-gold/50 decoration-2 underline-offset-4 transition-colors hover:decoration-gold"
            >
              Đăng ký lại
            </button>
          ) : (
            <AuthLink href="/auth/sign-up">Đăng ký lại</AuthLink>
          )}
        </>
      }
    >
      <div className="stagger space-y-5 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-xl bg-surface-2 text-gold">
          <MailCheckIcon className="size-8" />
        </span>
        <p className="font-text text-[0.95rem] leading-relaxed text-ink/85">
          Bọn mình vừa gửi link xác nhận tới
          <br />
          <strong className="break-all font-display text-ink">{email}</strong>
          <br />
          Mở mail và bấm link để kích hoạt tài khoản nha.
        </p>

        {sent && (
          <div className="text-left">
            <Alert tone="success" title="Đã gửi lại email">
              Ko thấy thì xem thử mục Spam hoặc Quảng cáo.
            </Alert>
          </div>
        )}
        {problem && (
          <div className="text-left">
            <Alert title={problem.title}>{problem.detail}</Alert>
          </div>
        )}

        <div className="grid gap-2 sm:grid-cols-2">
          <form action={action}>
            <input type="hidden" name="email" value={email} />
            <button
              type="submit"
              className="btn w-full"
              disabled={resent || pending || cooldown > 0}
              aria-busy={pending || undefined}
            >
              {pending ? "Đang gửi…" : cooldown > 0 ? `Gửi lại sau ${cooldown}s` : "Gửi lại email"}
            </button>
          </form>
          <Link href="/auth/sign-in" className="btn btn-primary">
            Tới đăng nhập
          </Link>
        </div>
      </div>
    </AuthCard>
  );
}
