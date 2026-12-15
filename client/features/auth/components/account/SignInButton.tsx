import Link from "next/link";
import { LogInIcon } from "@/components/icons/LogInIcon";

export function SignInButton() {
  return (
    <Link href="/auth/sign-in" className="btn btn-primary btn-shine w-full px-0 lg:px-4" aria-label="Đăng nhập">
      <LogInIcon className="size-[18px]" />
      <span className="hidden lg:inline">Đăng nhập</span>
    </Link>
  );
}
