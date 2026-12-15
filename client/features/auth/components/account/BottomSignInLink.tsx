import { LogInIcon } from "@/components/icons/LogInIcon";
import { BottomNavLink } from "@/components/layout/BottomNav";

export function BottomSignInLink() {
  return (
    <li>
      <BottomNavLink href="/auth/sign-in" label="Đăng nhập" icon={<LogInIcon className="size-[22px]" />} />
    </li>
  );
}
