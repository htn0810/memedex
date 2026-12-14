import { useActionState, useEffect, useState } from "react";
import { resendVerification } from "@/features/auth/actions/resend-verification";

export const RESEND_COOLDOWN_SECONDS = 60;

/** The cooldown only stops double clicks: the backend does not throttle resends yet. */
export function useResendVerification() {
  const [state, action, pending] = useActionState(resendVerification, { status: "idle" });
  const cooldown = useCooldown(state.status === "sent" ? state.sentAt : undefined);
  return { state, action, pending, cooldown };
}

function useCooldown(sentAt: number | undefined): number {
  // 0 until the first tick: the clamp below then shows the full cooldown, with no Date.now() during render.
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (sentAt === undefined) return;
    const endsAt = sentAt + RESEND_COOLDOWN_SECONDS * 1000;
    const id = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= endsAt) window.clearInterval(id);
    }, 1000);
    return () => window.clearInterval(id);
  }, [sentAt]);

  if (sentAt === undefined) return 0;
  const left = Math.ceil((sentAt + RESEND_COOLDOWN_SECONDS * 1000 - now) / 1000);
  return Math.min(RESEND_COOLDOWN_SECONDS, Math.max(0, left));
}
