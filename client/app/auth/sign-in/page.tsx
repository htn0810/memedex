import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInFlow } from "@/features/auth/components/sign-in/SignInFlow";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function SignInPage({ searchParams }: PageProps<"/auth/sign-in">) {
  return (
    <Suspense fallback={<SignInFlow />}>
      <SignInWithNotice searchParams={searchParams} />
    </Suspense>
  );
}

async function SignInWithNotice({ searchParams }: Pick<PageProps<"/auth/sign-in">, "searchParams">) {
  const { verified, next } = await searchParams;
  return (
    <SignInFlow
      notice={verified === "1" ? "verified" : undefined}
      next={typeof next === "string" ? next : undefined}
    />
  );
}
