import { GifSticker } from "@/components/ui/GifSticker";
import { GIFS } from "@/lib/gifs";
import { AuthCard } from "@/features/auth/components/shared/AuthCard";
import { AuthLink } from "@/features/auth/components/shared/AuthLink";
import { AUTH_PROBLEM_MESSAGES, fieldErrorMessages } from "@/features/auth/messages";
import { GoogleButton } from "@/features/auth/components/shared/GoogleButton";
import { LockIcon } from "@/components/icons/LockIcon";
import { MailIcon } from "@/components/icons/MailIcon";
import { Alert } from "@/components/ui/Alert";
import { Divider } from "@/components/ui/Divider";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { AUTH_LIMITS, type AuthProblem, type LoginRequest } from "@/features/auth/types/api";

export type SignInFormProps = {
  defaultEmail?: string;
  problem?: AuthProblem<keyof LoginRequest>;
  notice?: "verified";
  /** Where to go after sign-in; the action validates it. */
  next?: string;
  pending?: boolean;
  /** Absent in the static preview. */
  action?: (formData: FormData) => void;
  /** Unique per page; only needed when several forms render together (preview). */
  idPrefix?: string;
};

export function SignInForm({ defaultEmail, problem, notice, next, pending = false, action, idPrefix = "sign-in" }: SignInFormProps) {
  const fieldErrors = problem?.code === "validation_failed" ? fieldErrorMessages(problem.errors) : {};
  const message = problem ? AUTH_PROBLEM_MESSAGES[problem.code] : undefined;

  return (
    <AuthCard
      mascot={<GifSticker gif={GIFS.hiCat} bubble="Hí lô!" tone="gold" />}
      title={
        <>
          Chào mừng <span className="text-shimmer">trở lại</span>
        </>
      }
      subtitle="Đăng nhập để lưu meme và tìm lại trong 1 nốt nhạc."
      footer={
        <>
          Chưa có tài khoản? <AuthLink href="/auth/sign-up">Đăng ký</AuthLink>
        </>
      }
    >
      <div className="stagger space-y-5">
        {notice === "verified" && !problem && (
          <Alert tone="success" title="Kích hoạt xong rồi!">
            Email đã được xác nhận. Đăng nhập để bắt đầu sưu tầm meme nha.
          </Alert>
        )}
        {message && (
          <Alert title={message.title}>
            {message.detail}
            {problem?.code === "email_not_verified" && (
              <button
                type="button"
                className="mt-1.5 block font-display font-bold text-ink underline decoration-gold/50 decoration-2 underline-offset-4 hover:decoration-gold"
              >
                Gửi lại email xác nhận
              </button>
            )}
          </Alert>
        )}

        <form className="space-y-4" noValidate action={action}>
          {next && <input type="hidden" name="next" value={next} />}
          <Field
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            label="Email"
            autoComplete="email"
            placeholder="ban@vidu.com"
            required
            maxLength={AUTH_LIMITS.emailMax}
            defaultValue={defaultEmail}
            disabled={pending}
            icon={<MailIcon />}
            error={fieldErrors.email}
          />
          <Field
            id={`${idPrefix}-password`}
            name="password"
            type="password"
            label="Mật khẩu"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            disabled={pending}
            icon={<LockIcon />}
            error={fieldErrors.password}
          />
          <div className="pt-1">
            <SubmitButton label="Đăng nhập" pendingLabel="Đang đăng nhập…" pending={pending} />
          </div>
        </form>

        <Divider label="hoặc" />
        <GoogleButton label="Tiếp tục với Google" />
      </div>
    </AuthCard>
  );
}
