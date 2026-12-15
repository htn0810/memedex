import { LogOutIcon } from "@/components/icons/LogOutIcon";
import { signOut } from "@/features/auth/actions/sign-out";

/** A plain form, so sign-out works before hydration and needs no client JS. */
export function SignOutButton({ variant }: { variant: "side" | "bottom" }) {
  const className =
    variant === "side"
      ? "flex h-10 w-full items-center justify-center gap-3 rounded-sm text-ink-muted transition-colors hover:bg-rail-hover/60 hover:text-ink lg:justify-start lg:px-2"
      : "flex h-full w-full flex-col items-center justify-center gap-0.5 text-[0.7rem] text-ink-muted";

  return (
    <form action={signOut} className={variant === "bottom" ? "h-full" : undefined}>
      <button type="submit" className={className} aria-label="Đăng xuất">
        <LogOutIcon className={variant === "side" ? "size-[18px]" : "size-[22px]"} />
        <span className={variant === "side" ? "hidden text-sm lg:inline" : undefined}>Đăng xuất</span>
      </button>
    </form>
  );
}
