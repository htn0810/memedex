import { getCurrentUser } from "@/features/auth/api/endpoint";
import { SignInButton } from "@/features/auth/components/account/SignInButton";
import { SignOutButton } from "@/features/auth/components/account/SignOutButton";
import { UserMenu } from "@/features/auth/components/account/UserMenu";

export async function AccountSlot() {
  const user = await getCurrentUser();
  if (!user) return <SignInButton />;

  return (
    <div className="space-y-1">
      <UserMenu user={user} />
      <SignOutButton variant="side" />
    </div>
  );
}
