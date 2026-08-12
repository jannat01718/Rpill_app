"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui";
import type { RewardChartPoint } from "../types";

const ranges = ["7D", "30D", "Season"] as const;
type ChartRange = (typeof ranges)[number];

export function RewardsPointsChart({ points }: { points: readonly RewardChartPoint[] }) {
  const [range, setRange] = useState<ChartRange>("30D");
  const visible = useMemo(() => {
    const count = range === "7D" ? 7 : points.length;
    return points.slice(-count);
  }, [points, range]);

  const max = Math.max(1, ...visible.map((point) => point.seasonPoints));
  const coordinates = visible.map((point, index) => {
    const x = visible.length <= 1 ? 0 : (index / (visible.length - 1)) * 100;
    const y = 92 - (point.seasonPoints / max) * 76;
    return `${x},${y}`;
  }).join(" ");

  return (
    <section className="min-w-0" aria-label="Season points chart">
      <div className="mb-3 flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[0.95rem] font-semibold text-text-primary">Season progress</p>
          <p className="text-[0.75rem] text-text-secondary">Points history</p>
        </div>
        <div className="flex flex-wrap gap-1" aria-label="Chart range">
          {ranges.map((item) => (
            <Button key={item} size="compact" variant={range === item ? "secondary" : "ghost"} className="min-h-9 px-3" onClick={() => setRange(item)}>
              {item}
            </Button>
          ))}
        </div>
      </div>
      <div className="min-w-0 overflow-hidden rounded-[0.95rem] border border-border bg-background-raised p-3">
        <svg viewBox="0 0 100 100" className="block h-32 w-full sm:h-36" preserveAspectRatio="none" role="img" aria-label={`Season points ${range} chart`}>
          <path d="M0 92H100" stroke="currentColor" className="text-border" vectorEffect="non-scaling-stroke" />
          <polyline points={coordinates} fill="none" stroke="currentColor" className="text-primary" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </section>
  );
}
