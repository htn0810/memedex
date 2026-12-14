import { GifSticker } from "@/components/ui/GifSticker";
import { GIFS } from "@/lib/gifs";
import { AuthCard } from "@/features/auth/components/shared/AuthCard";
import { AuthLink } from "@/features/auth/components/shared/AuthLink";
import { AUTH_PROBLEM_MESSAGES, fieldErrorMessages } from "@/features/auth/messages";
import { GoogleButton } from "@/features/auth/components/shared/GoogleButton";
import { ResendVerificationLink } from "@/features/auth/components/resend/ResendVerificationLink";
import { LockIcon } from "@/components/icons/LockIcon";
import { MailIcon } from "@/components/icons/MailIcon";
import { UserIcon } from "@/components/icons/UserIcon";
import { Alert } from "@/components/ui/Alert";
import { Divider } from "@/components/ui/Divider";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { AUTH_LIMITS, type AuthProblem, type RegisterRequest } from "@/features/auth/types/api";

export type SignUpFormProps = {
  defaultValues?: Partial<Pick<RegisterRequest, "displayName" | "email">>;
  problem?: AuthProblem<keyof RegisterRequest>;
  pending?: boolean;
  /** Absent in the static preview. */
  action?: (formData: FormData) => void;
  /** Unique per page; only needed when several forms render together (preview). */
  idPrefix?: string;
};

export function SignUpForm({ defaultValues, problem, pending = false, action, idPrefix = "sign-up" }: SignUpFormProps) {
  const fieldErrors = problem?.code === "validation_failed" ? fieldErrorMessages(problem.errors) : {};
  const message = problem ? AUTH_PROBLEM_MESSAGES[problem.code] : undefined;
  const emailTaken = problem?.code === "email_already_registered";

  return (
    <AuthCard
      mascot={<GifSticker gif={GIFS.kungFuCat} bubble="Vô đây!" />}
      title={
        <>
          Gia nhập <span className="text-shimmer">MemeDex</span>
        </>
      }
      subtitle="Up meme, tự nhận chữ trong ảnh, tìm có dấu hay ko dấu đều ra."
      footer={
        <>
          Đã có tài khoản? <AuthLink href="/auth/sign-in">Đăng nhập</AuthLink>
        </>
      }
    >
      <div className="stagger space-y-5">
        {message && (
          <Alert title={message.title}>
            {message.detail}
            {emailTaken && (
              <>
                <span className="mt-1.5 block">
                  <AuthLink href="/auth/sign-in">Đăng nhập bằng email này</AuthLink>
                </span>
                {defaultValues?.email && <ResendVerificationLink email={defaultValues.email} />}
              </>
            )}
          </Alert>
        )}

        <form action={action} className="space-y-4" noValidate>
          <Field
            id={`${idPrefix}-display-name`}
            name="displayName"
            label="Tên hiển thị"
            autoComplete="nickname"
            placeholder="Mèo Béo 2k3"
            required
            maxLength={AUTH_LIMITS.displayNameMax}
            defaultValue={defaultValues?.displayName}
            disabled={pending}
            icon={<UserIcon />}
            hint={`Tối đa ${AUTH_LIMITS.displayNameMax} ký tự, đổi lại sau được.`}
            error={fieldErrors.displayName}
          />
          <Field
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            label="Email"
            autoComplete="email"
            placeholder="ban@vidu.com"
            required
            maxLength={AUTH_LIMITS.emailMax}
            defaultValue={defaultValues?.email}
            disabled={pending}
            icon={<MailIcon />}
            hint="Bọn mình sẽ gửi link xác nhận tới email này."
            error={fieldErrors.email ?? (emailTaken ? "Email đã được dùng." : undefined)}
          />
          <Field
            id={`${idPrefix}-password`}
            name="password"
            type="password"
            label="Mật khẩu"
            autoComplete="new-password"
            placeholder="••••••••"
            required
            minLength={AUTH_LIMITS.passwordMin}
            disabled={pending}
            icon={<LockIcon />}
            hint={`Ít nhất ${AUTH_LIMITS.passwordMin} ký tự. Một câu ngắn dễ nhớ là đẹp.`}
            error={fieldErrors.password}
          />
          <div className="pt-1">
            <SubmitButton label="Tạo tài khoản" pendingLabel="Đang tạo tài khoản…" pending={pending} />
          </div>
        </form>

        <Divider label="hoặc" />
        <GoogleButton label="Đăng ký với Google" />
      </div>
    </AuthCard>
  );
}
