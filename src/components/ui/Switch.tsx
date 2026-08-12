import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label: string;
  description?: string;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { id, label, description, className, ...props },
  ref,
) {
  const generatedId = useId();
  const switchId = id ?? generatedId;

  return (
    <label htmlFor={switchId} className="flex min-h-11 min-w-0 cursor-pointer items-center justify-between gap-3">
      <span className="min-w-0">
        <span className="block text-sm font-medium text-text-primary">{label}</span>
        {description ? <span className="mt-0.5 block text-xs text-text-muted">{description}</span> : null}
      </span>
      <span className="relative inline-flex shrink-0">
        <input
          ref={ref}
          id={switchId}
          type="checkbox"
          role="switch"
          className={cn("peer sr-only", className)}
          {...props}
        />
        <span
          aria-hidden="true"
          className="h-7 w-12 rounded-full border border-border bg-background-raised transition-colors peer-checked:border-primary/50 peer-checked:bg-primary/20 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 peer-disabled:opacity-50"
        />
        <span
          aria-hidden="true"
          className="absolute left-1 top-1 size-5 rounded-full bg-text-muted transition-transform peer-checked:translate-x-5 peer-checked:bg-primary"
        />
      </span>
    </label>
  );
});
