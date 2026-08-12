import { AddressCopy, Badge, Card } from "@/components/ui";
import { formatActivityTime } from "../format";
import type { ActivityEvent } from "../types";

const tone = { buy: "success", sell: "warning", launch: "primary", reward: "neutral" } as const;

export function ActivityEventCard({ event }: { event: ActivityEvent }) {
  return (
    <Card className="min-w-0 p-4 transition-colors hover:border-border-strong sm:p-[1.125rem]" data-testid={`activity-event-${event.id}`}>
      <div className="grid min-w-0 grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3">
        <span className={`grid size-11 place-items-center rounded-[0.6875rem] border bg-[#0b0e12] ${event.type === "buy" || event.type === "reward" ? "border-success/35 text-success" : event.type === "sell" ? "border-danger/35 text-danger" : "border-primary/35 text-secondary"}`}>
          <span className="font-mono text-[0.625rem] font-bold">{event.type.slice(0, 1).toUpperCase()}</span>
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={tone[event.type]}>{event.type.toUpperCase()}</Badge>
            <Badge tone="neutral">{event.verification === "onchain" ? "Indexed on-chain" : "Backend verified"}</Badge>
          </div>
          <h3 className="mt-2 break-words text-[0.8125rem] font-semibold tracking-[-0.02em] text-text-primary">{event.title}</h3>
          <p className="mt-1 break-words text-[0.625rem] leading-5 text-text-muted">{event.detail}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-mono text-[0.6875rem] font-semibold tabular-nums text-text-primary">{event.value}</p>
          <p className="mt-1.5 font-mono text-[0.625rem] text-text-muted">{formatActivityTime(event.timeIso)}</p>
        </div>
      </div>
      <dl className="mt-4 grid min-w-0 grid-cols-3 gap-3 border-t border-border pt-3 font-mono text-[0.625rem]">
        <div className="min-w-0"><dt className="text-text-muted">Wallet</dt><dd className="mt-1"><AddressCopy value={event.wallet} /></dd></div>
        <div className="min-w-0"><dt className="text-text-muted">Token</dt><dd className="mt-1 text-text-secondary">{event.tokenSymbol ? `$${event.tokenSymbol}` : "—"}</dd></div>
        <div className="min-w-0"><dt className="text-text-muted">Network</dt><dd className="mt-1 text-text-secondary">{event.network}</dd></div>
      </dl>
    </Card>
  );
}
