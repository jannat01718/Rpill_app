import { forwardRef, useId, type SelectHTMLAttributes } from "react";
import { ChevronDownIcon } from "@/components/icons/AppIcons";
import { cn } from "@/lib/cn";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { id, label, hint, error, className, children, "aria-describedby": ariaDescribedBy, ...props },
  ref,
) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hintId = hint ? `${selectId}-hint` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const describedBy = [ariaDescribedBy, hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="min-w-0">
      {label ? (
        <label htmlFor={selectId} className="mb-1.5 block text-[0.6875rem] font-semibold text-text-secondary">
          {label}
        </label>
      ) : null}
      <div className="relative min-w-0">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            "min-h-11 w-full min-w-0 appearance-none rounded-control border bg-[#0d0e10] px-3 pr-10 text-[0.75rem] text-text-primary outline-none shadow-[inset_0_1px_0_rgba(255,255,255,0.018)]",
            "hover:border-border-strong focus:border-primary/60 focus:ring-3 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50",
            error ? "border-danger/70" : "border-border",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-text-muted" aria-hidden="true">
          <ChevronDownIcon size={16} />
        </span>
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 text-[0.625rem] text-danger" role="alert">{error}</p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-[0.625rem] text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
});
