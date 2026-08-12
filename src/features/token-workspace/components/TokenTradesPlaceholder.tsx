import { Badge, Card } from "@/components/ui";
import type { TokenTradeRecord } from "../types";

function short(value:string){return value.length>14?`${value.slice(0,7)}…${value.slice(-5)}`:value;}
export function TokenTradesPlaceholder({trades=[]}:{trades?:readonly TokenTradeRecord[]}) {
  return (
    <Card className="p-3 sm:p-4" data-testid="token-trades-summary">
      <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-text-primary">Recent indexed trades</h3><Badge>{trades.length} shown</Badge></div>
      {trades.length?<div className="mt-3 grid gap-2">{trades.map(trade=><div key={trade.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-control border border-border bg-background-raised p-3"><Badge tone={trade.side==="buy"?"success":"danger"}>{trade.side}</Badge><div className="min-w-0"><p className="truncate text-xs text-text-primary">{trade.tokenAmount.toLocaleString(undefined,{maximumFractionDigits:4})} tokens · {trade.ethAmount.toLocaleString(undefined,{maximumFractionDigits:6})} ETH</p><p className="mt-1 truncate font-mono text-[0.625rem] text-text-muted">{short(trade.wallet)} · {short(trade.transactionHash)}</p></div><div className="text-right"><Badge tone={trade.finality==="finalized"?"success":"warning"}>{trade.finality}</Badge><p className="mt-1 text-[0.625rem] text-text-muted">{new Date(trade.occurredAtIso).toLocaleString()}</p></div></div>)}</div>:<p className="mt-3 text-xs leading-5 text-text-secondary">No indexed trades are available for this token yet.</p>}
    </Card>
  );
}
