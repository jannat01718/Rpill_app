import { Card } from "@/components/ui";
import { formatMarketUsd } from "@/features/market/format";
import type { TokenPricePoint } from "../types";

interface TokenPriceChartProps {
  points: readonly TokenPricePoint[];
  title?: string;
  expanded?: boolean;
}

export function TokenPriceChart({ points, title = "24h market chart", expanded = false }: TokenPriceChartProps) {
  const values = points.map((point) => point.value);
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 1;
  const range = Math.max(max - min, max * 0.01, 0.0000001);
  const width = 720;
  const height = 260;
  const paddingX = 12;
  const paddingY = 16;
  const usableWidth = width - paddingX * 2;
  const usableHeight = height - paddingY * 2;
  const plot = points.map((point, index) => {
    const x = paddingX + (index / Math.max(points.length - 1, 1)) * usableWidth;
    const y = paddingY + (1 - (point.value - min) / range) * usableHeight;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ");

  return (
    <Card className="min-w-0 p-3 sm:p-4" data-testid="token-price-chart">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="rp-eyebrow">Market chart</p>
          <h2 className="mt-2 text-base font-semibold tracking-[-0.02em] text-text-primary">{title}</h2>
          <p className="mt-1 text-[0.625rem] text-text-muted">Price history from the active token data adapter</p>
        </div>
        <div className="text-right font-mono text-[0.625rem] text-text-muted">
          <div>High <strong className="text-text-secondary">{formatMarketUsd(max)}</strong></div>
          <div className="mt-1">Low <strong className="text-text-secondary">{formatMarketUsd(min)}</strong></div>
        </div>
      </div>

      <div className={`mt-4 w-full min-w-0 overflow-hidden rounded-[0.75rem] border border-border bg-[linear-gradient(180deg,rgba(236,69,79,0.025),transparent_34%),#090a0c] ${expanded ? "h-72 sm:h-96" : "h-60 sm:h-72"}`}>
        {!points.length?<div className="grid size-full place-items-center px-5 text-center text-xs text-text-muted">No verified price history has been indexed for this token yet.</div>:
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="block size-full" role="img" aria-label={`${title}; ${points.length} price points`}>
          <line x1="12" x2="708" y1="65" y2="65" stroke="currentColor" className="text-border" />
          <line x1="12" x2="708" y1="130" y2="130" stroke="currentColor" className="text-border" />
          <line x1="12" x2="708" y1="195" y2="195" stroke="currentColor" className="text-border" />
          {plot ? <polyline points={plot} fill="none" stroke="currentColor" strokeWidth="3" vectorEffect="non-scaling-stroke" className="text-secondary" /> : null}
        </svg>}
      </div>

      <div className="mt-3 flex min-w-0 items-center justify-between gap-3 font-mono text-[0.625rem] text-text-muted">
        <span>{points[0]?.label ?? "Start"}</span>
        <span>{points.at(-1)?.label ?? "Now"}</span>
      </div>
    </Card>
  );
}
