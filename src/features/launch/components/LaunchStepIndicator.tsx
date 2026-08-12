import type { LaunchStep } from "../types";

const steps = [
  { id: 1, label: "Token details" },
  { id: 2, label: "Launch model" },
  { id: 3, label: "Review" },
] as const;

export function LaunchStepIndicator({ step }: { step: LaunchStep }) {
  return (
    <ol className="grid min-w-0 grid-cols-3 gap-2.5" aria-label="Create token progress">
      {steps.map((item) => {
        const active = item.id === step;
        const complete = item.id < step;
        return (
          <li key={item.id} className="min-w-0">
            <div className={`flex min-h-12 min-w-0 items-center gap-2.5 rounded-[0.625rem] border px-3 ${active ? "border-primary/30 bg-primary/[0.08] text-text-primary" : complete ? "border-success/25 bg-success/[0.06] text-text-secondary" : "border-border bg-white/[0.018] text-text-muted"}`}>
              <span className={`grid size-6 shrink-0 place-items-center rounded-full border font-mono text-[0.625rem] font-semibold ${active ? "border-primary/60 text-secondary" : complete ? "border-success/50 text-success" : "border-border text-text-muted"}`}>{item.id}</span>
              <span className="truncate text-[0.6875rem] font-semibold">{item.label}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
