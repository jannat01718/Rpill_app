import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  label?: string;
  hint?: string;
  error?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { id, label, hint, error, prefix, suffix, className, "aria-describedby": ariaDescribedBy, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [ariaDescribedBy, hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="min-w-0">
      {label ? (
        <label htmlFor={inputId} className="mb-1.5 block text-[0.6875rem] font-semibold text-text-secondary">
          {label}
        </label>
      ) : null}

      <div
        className={cn(
          "flex min-h-11 min-w-0 items-center gap-2 rounded-control border bg-[#0d0e10] px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.018)] transition-colors",
          error ? "border-danger/70" : "border-border hover:border-border-strong focus-within:border-primary/60",
          "focus-within:ring-3 focus-within:ring-primary/10",
        )}
      >
        {prefix ? <span className="shrink-0 text-xs text-text-muted">{prefix}</span> : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            "min-h-11 min-w-0 flex-1 bg-transparent py-2 text-[0.75rem] text-text-primary outline-none placeholder:text-text-muted",
            "disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          {...props}
        />
        {suffix ? <span className="shrink-0 text-[0.6875rem] font-medium text-text-secondary">{suffix}</span> : null}
      </div>

      {error ? (
        <p id={errorId} className="mt-1.5 text-[0.625rem] text-danger" role="alert">{error}</p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-[0.625rem] text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
});
