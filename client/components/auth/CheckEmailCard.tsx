import Link from "next/link";
import { GifSticker } from "@/components/ui/GifSticker";
import { GIFS } from "@/lib/gifs";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthLink } from "@/components/auth/AuthLink";
import { MailCheckIcon } from "@/components/icons/MailCheckIcon";
import { Alert } from "@/components/ui/Alert";

type CheckEmailCardProps = {
  email: string;
  /** Static stand-in for "verification email sent again". */
  resent?: boolean;
};

/** Shown after POST /auth/register returns status PENDING. */
export function CheckEmailCard({ email, resent = false }: CheckEmailCardProps) {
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
          Nhầm email? <AuthLink href="/auth/sign-up">Đăng ký lại</AuthLink>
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

        {resent && (
          <div className="text-left">
            <Alert tone="success" title="Đã gửi lại email">
              Ko thấy thì xem thử mục Spam hoặc Quảng cáo.
            </Alert>
          </div>
        )}

        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" className="btn" disabled={resent}>
            Gửi lại email
          </button>
          <Link href="/auth/sign-in" className="btn btn-primary">
            Tới đăng nhập
          </Link>
        </div>
      </div>
    </AuthCard>
  );
}

