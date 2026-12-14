import type { Metadata } from "next";
import { SignUpFlow } from "@/features/auth/components/sign-up/SignUpFlow";

export const metadata: Metadata = { title: "Đăng ký" };

export default function SignUpPage() {
  return <SignUpFlow />;
}
