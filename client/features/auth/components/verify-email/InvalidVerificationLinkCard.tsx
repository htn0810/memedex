import { AuthCard } from "@/features/auth/components/shared/AuthCard";
import { AuthLink } from "@/features/auth/components/shared/AuthLink";
import { AUTH_PROBLEM_MESSAGES } from "@/features/auth/messages";
import { ResendVerificationForm } from "@/features/auth/components/resend/ResendVerificationForm";
import { GifSticker } from "@/components/ui/GifSticker";
import { GIFS } from "@/lib/gifs";

export function InvalidVerificationLinkCard() {
  const message = AUTH_PROBLEM_MESSAGES.invalid_verification_token;

  return (
    <AuthCard
      mascot={<GifSticker gif={GIFS.huhCat} bubble="Ủa link đâu?" tone="gold" />}
      title={
        <>
          Link <span className="text-shimmer">hết hạn</span> rồi
        </>
      }
      subtitle={message.detail}
      footer={
        <>
          Đã kích hoạt rồi? <AuthLink href="/auth/sign-in">Đăng nhập</AuthLink>
        </>
      }
    >
      <ResendVerificationForm />
    </AuthCard>
  );
}
