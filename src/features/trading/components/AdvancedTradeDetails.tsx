import type { TradeQuoteView, TradeSide } from "../types";
import { formatTradeAsset } from "../format";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-3 py-1.5">
      <span className="min-w-0 text-[0.625rem] text-text-muted">{label}</span>
      <span className="min-w-0 break-words text-right font-mono text-[0.625rem] tabular-nums text-text-secondary">{value}</span>
    </div>
  );
}

export function AdvancedTradeDetails({ side, symbol, quoteView, hasAttributedReferrer }: {
  side: TradeSide;
  symbol: string;
  quoteView: TradeQuoteView;
  hasAttributedReferrer: boolean;
}) {
  const quote = quoteView.quote;
  const routing = hasAttributedReferrer
    ? "75% Treasury · 20% Referral · 5% Community"
    : "75% Treasury · 25% Community (unassigned referral redirected)";

  return (
    <details className="min-w-0 rounded-[0.625rem] border border-border bg-[#0d0e10]" data-testid="advanced-trade-details">
      <summary className="flex min-h-10 cursor-pointer items-center px-3 font-mono text-[0.625rem] font-semibold text-text-secondary marker:text-secondary">
        Advanced Trade Details
      </summary>
      <div className="min-w-0 border-t border-border px-3 py-2">
        <DetailRow label="Gross trade value" value={quote ? formatTradeAsset(quote.notionalEth, "ETH") : "—"} />
        <DetailRow label="Platform fee" value={quote ? `${formatTradeAsset(quote.fees.platformFeeEth, "ETH")} · ${quote.fees.platformFeePercent.toFixed(2)}%` : "1.20%"} />
        <DetailRow label="Creator fee" value={quote ? `${formatTradeAsset(quote.fees.creatorFeeEth, "ETH")} · ${quote.fees.creatorFeePercent.toFixed(2)}%` : "—"} />
        <DetailRow label="Fee destination" value={routing} />
        <DetailRow label="Curve route" value="Virtual reserve · x × y = k" />
        <DetailRow label="Limit" value={quote ? side === "buy" ? `${formatTradeAsset(quote.maximumInput, "ETH")} gross remaining` : `${formatTradeAsset(quote.maximumInput, symbol)} curve balance` : "—"} />
      </div>
    </details>
  );
}
