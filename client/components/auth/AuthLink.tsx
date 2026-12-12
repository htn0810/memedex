import Link from "next/link";
import type { ReactNode } from "react";

/** Inline text link used inside auth copy: ink text, gold underline. */
export function AuthLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="font-display font-bold text-ink underline decoration-gold/50 decoration-2 underline-offset-4 transition-colors hover:decoration-gold"
    >
      {children}
    </Link>
  );
}
