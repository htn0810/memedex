import type { ReactNode } from "react";
import { AlertTriangleIcon } from "@/components/icons/AlertTriangleIcon";
import { CheckCircleIcon } from "@/components/icons/CheckCircleIcon";

type AlertProps = {
  tone?: "danger" | "success";
  title: string;
  children?: ReactNode;
};

const TONES = {
  danger: { box: "border-danger/40 bg-danger/10", icon: "text-danger", Icon: AlertTriangleIcon },
  success: { box: "border-success/40 bg-success/10", icon: "text-success", Icon: CheckCircleIcon },
} as const;

export function Alert({ tone = "danger", title, children }: AlertProps) {
  const { box, icon, Icon } = TONES[tone];

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`flex gap-2.5 rounded-md border px-3 py-2.5 motion-safe:animate-card-in ${box}`}
    >
      <Icon className={`mt-0.5 size-[18px] shrink-0 ${icon}`} />
      <div className="min-w-0 space-y-0.5">
        <p className="font-display text-sm font-bold">{title}</p>
        {children && <div className="font-text text-[0.8rem] text-ink/80">{children}</div>}
      </div>
    </div>
  );
}
