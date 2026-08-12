import { cn } from "@/lib/cn";
import type { TradeSide } from "../types";

export interface TradeSideTabsProps {
  value: TradeSide;
  onChange: (side: TradeSide) => void;
}

export function TradeSideTabs({ value, onChange }: TradeSideTabsProps) {
  return (
    <div role="group" aria-label="Trade side" className="grid min-w-0 grid-cols-2 gap-1 rounded-control border border-border bg-[#0c0d0f] p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]">
      {(["buy", "sell"] as const).map((side) => {
        const selected = value === side;
        return (
          <button
            key={side}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(side)}
            className={cn(
              "min-h-10 min-w-0 rounded-[0.4375rem] border px-3 text-[0.75rem] font-semibold capitalize transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              selected
                ? side === "buy" ? "border-primary/30 bg-primary/12 text-secondary" : "border-danger/30 bg-danger/10 text-danger"
                : "border-transparent text-text-muted hover:bg-white/[0.025] hover:text-text-primary",
            )}
          >
            {side}
          </button>
        );
      })}
    </div>
  );
}
