import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "compact" | "standard";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

export const buttonVariantClasses: Record<ButtonVariant, string> = {
  primary:
    "border-primary/80 bg-gradient-to-b from-secondary to-primary text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_22px_rgba(236,69,79,0.22)] hover:from-secondary hover:to-primary-strong",
  secondary:
    "border-border bg-gradient-to-b from-[#1d1e22] to-[#17181b] text-text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_5px_14px_rgba(0,0,0,0.16)] hover:border-border-strong hover:from-[#232429] hover:to-[#1b1c20]",
  ghost:
    "border-border bg-white/[0.018] text-text-secondary hover:bg-white/[0.05] hover:text-text-primary",
  danger:
    "border-danger/35 bg-danger/[0.085] text-danger hover:border-danger/55 hover:bg-danger/[0.13]",
};

export const buttonSizeClasses: Record<ButtonSize, string> = {
  compact: "min-h-9 px-3 text-[0.6875rem]",
  standard: "min-h-11 px-4 text-[0.75rem]",
};

export function buttonClassName({
  variant = "primary",
  size = "standard",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "inline-flex min-w-0 items-center justify-center gap-2 rounded-control border font-semibold transition-all duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:cursor-not-allowed disabled:opacity-50",
    buttonVariantClasses[variant],
    buttonSizeClasses[size],
    className,
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "standard",
    loading = false,
    leadingIcon,
    trailingIcon,
    className,
    disabled,
    children,
    type = "button",
    ...props
  },
  ref,
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={buttonClassName({ variant, size, className })}
      {...props}
    >
      {loading ? (
        <span aria-hidden="true" className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent" />
      ) : (
        leadingIcon
      )}
      <span className="min-w-0 break-words">{children}</span>
      {!loading && trailingIcon}
    </button>
  );
});
