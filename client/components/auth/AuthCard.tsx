import type { ReactNode } from "react";

type AuthCardProps = {
  title: ReactNode;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Sticker that peeks over the top edge of the card. */
  mascot?: ReactNode;
};

export function AuthCard({ title, subtitle, children, footer, mascot }: AuthCardProps) {
  return (
    <section
      className={`relative w-full max-w-[420px] rounded-xl bg-surface p-6 shadow-pop ring-1 ring-line motion-safe:animate-card-in sm:p-8
                  ${mascot ? "mt-16 pt-14 sm:pt-18" : ""}`}
    >
      {mascot && <div className="absolute -top-14 left-1/2 -translate-x-[48px] sm:-translate-x-[56px]">{mascot}</div>}

      <header className="mb-6 space-y-2 text-center">
        <h1 className="font-display text-3xl font-bold leading-[1.15] tracking-[-0.01em]">{title}</h1>
        {subtitle && <p className="font-text text-sm text-ink-muted">{subtitle}</p>}
      </header>

      {children}

      {footer && (
        <footer className="mt-6 border-t border-line pt-5 text-center font-text text-sm text-ink-muted">
          {footer}
        </footer>
      )}
    </section>
  );
}
