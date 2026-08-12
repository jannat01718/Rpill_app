import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "border-border bg-white/[0.03] text-text-secondary",
  primary: "border-primary/25 bg-primary/[0.075] text-secondary",
  success: "border-success/25 bg-success/[0.09] text-success",
  warning: "border-warning/25 bg-warning/[0.09] text-warning",
  danger: "border-danger/25 bg-danger/[0.09] text-danger",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex min-h-6 max-w-full items-center rounded-full border px-2 py-0.5 font-mono text-[0.625rem] font-semibold leading-4 tracking-[0.03em]",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
