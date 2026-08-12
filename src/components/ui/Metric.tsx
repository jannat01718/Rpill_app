import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface MetricProps extends Omit<HTMLAttributes<HTMLDListElement>, "children"> {
  label: string;
  value: ReactNode;
  helper?: ReactNode;
}

export function Metric({ label, value, helper, className, ...props }: MetricProps) {
  return (
    <dl className={cn("min-w-0 rounded-[0.625rem] border border-border bg-black/20 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)]", className)} {...props}>
      <dt className="font-mono text-[0.625rem] font-semibold uppercase tracking-[0.07em] text-text-muted">{label}</dt>
      <dd className="mt-2 min-w-0 break-words text-[0.8125rem] font-semibold tabular-nums text-text-primary">{value}</dd>
      {helper ? <dd className="mt-1.5 text-[0.625rem] leading-4 text-text-muted">{helper}</dd> : null}
    </dl>
  );
}
