import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/features/auth/components/shared/AuthCard";
import { InvalidVerificationLinkCard } from "@/features/auth/components/verify-email/InvalidVerificationLinkCard";
import { VerifyEmailCard } from "@/features/auth/components/verify-email/VerifyEmailCard";

export const metadata: Metadata = {
  title: "Xác nhận email",
  // The URL carries a one-time token: never send it to other sites in the Referer header.
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage({ searchParams }: PageProps<"/auth/verify-email">) {
  return (
    <Suspense fallback={<ReadingLinkCard />}>
      <VerifyEmail searchParams={searchParams} />
    </Suspense>
  );
}

async function VerifyEmail({ searchParams }: Pick<PageProps<"/auth/verify-email">, "searchParams">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return <InvalidVerificationLinkCard />;
  }
  return <VerifyEmailCard token={token} />;
}

function ReadingLinkCard() {
  return (
    <AuthCard title="Xác nhận email">
      <p className="text-center font-text text-sm text-ink-muted">Đang đọc link xác nhận…</p>
    </AuthCard>
  );
}
