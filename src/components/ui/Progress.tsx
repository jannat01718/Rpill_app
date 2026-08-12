import { cn } from "@/lib/cn";

export interface ProgressProps {
  value: number;
  max?: number;
  label?: string;
  className?: string;
}

export function Progress({ value, max = 100, label = "Progress", className }: ProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const normalized = Math.min(Math.max(value, 0), safeMax);
  const percentage = (normalized / safeMax) * 100;

  return (
    <div className={cn("min-w-0", className)}>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-[#26272c] shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={normalized}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary-strong to-secondary shadow-[0_0_14px_rgba(236,69,79,0.24)] transition-[width] duration-200"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
