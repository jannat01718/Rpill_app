import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div className={cn("grid min-h-48 place-items-center rounded-card border border-dashed border-border p-6 text-center", className)}>
      <div className="max-w-md min-w-0">
        {icon ? <div className="mx-auto mb-3 grid size-11 place-items-center rounded-full bg-surface-raised text-primary">{icon}</div> : null}
        <h3 className="text-base font-semibold text-text-primary">{title}</h3>
        {description ? <p className="mt-1 text-sm text-text-secondary">{description}</p> : null}
        {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
      </div>
    </div>
  );
}
