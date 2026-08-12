import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ eyebrow, title, description, actions, className }: PageHeaderProps) {
  return (
    <header className={cn("flex min-w-0 flex-col gap-5 xl:flex-row xl:items-end xl:justify-between", className)}>
      <div className="min-w-0">
        {eyebrow ? <p className="rp-eyebrow mb-2">{eyebrow}</p> : null}
        <h1 className="rp-page-heading text-text-primary">{title}</h1>
        {description ? <p className="mt-2.5 max-w-[47rem] text-[0.8125rem] leading-6 text-text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div> : null}
    </header>
  );
}
