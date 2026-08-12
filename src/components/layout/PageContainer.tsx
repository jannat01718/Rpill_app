import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function PageContainer({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[var(--rp-max-content-width)] px-[var(--rp-page-gutter-mobile)] sm:px-[var(--rp-page-gutter-tablet)] lg:px-[var(--rp-page-gutter-desktop)] xl:px-[var(--rp-page-gutter-wide)]",
        className,
      )}
      {...props}
    />
  );
}
