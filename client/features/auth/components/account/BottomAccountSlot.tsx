import { BottomNavLink } from "@/components/layout/BottomNav";
import { ME_NAV_ITEM } from "@/components/layout/navItems";
import { getCurrentUser } from "@/features/auth/api/endpoint";
import { BottomSignInLink } from "@/features/auth/components/account/BottomSignInLink";
import { SignOutButton } from "@/features/auth/components/account/SignOutButton";

export async function BottomAccountSlot({ currentHref }: { currentHref: string }) {
  const user = await getCurrentUser();
  if (!user) return <BottomSignInLink />;

  return (
    <>
      <li>
        <BottomNavLink {...ME_NAV_ITEM} current={currentHref === ME_NAV_ITEM.href} />
      </li>
      <li>
        <SignOutButton variant="bottom" />
      </li>
    </>
  );
}
