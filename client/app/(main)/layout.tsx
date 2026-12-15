import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { AccountSlot } from "@/features/auth/components/account/AccountSlot";
import { BottomAccountSlot } from "@/features/auth/components/account/BottomAccountSlot";
import { BottomSignInLink } from "@/features/auth/components/account/BottomSignInLink";
import { SignInButton } from "@/features/auth/components/account/SignInButton";

const CURRENT_HREF = "/";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell
      currentHref={CURRENT_HREF}
      sideAccount={
        <Suspense fallback={<SignInButton />}>
          <AccountSlot />
        </Suspense>
      }
      bottomAccount={
        <Suspense fallback={<BottomSignInLink />}>
          <BottomAccountSlot currentHref={CURRENT_HREF} />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
