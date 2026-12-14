import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/features/auth/components/sign-in/SignInForm";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function SignInPage({ searchParams }: PageProps<"/auth/sign-in">) {
  return (
    <Suspense fallback={<SignInForm />}>
      <SignInWithNotice searchParams={searchParams} />
    </Suspense>
  );
}

async function SignInWithNotice({ searchParams }: Pick<PageProps<"/auth/sign-in">, "searchParams">) {
  const { verified } = await searchParams;
  return <SignInForm notice={verified === "1" ? "verified" : undefined} />;
}
