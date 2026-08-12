import type { TradeQuoteView, TradeSide } from "../types";
import { formatTradeAsset, formatTradeUsd } from "../format";

function QuoteRow({ label, value, testId }: { label: string; value: string; testId?: string }) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-3 py-1.5">
      <span className="min-w-0 text-[0.625rem] text-text-muted">{label}</span>
      <strong data-testid={testId} className="min-w-0 break-words text-right font-mono text-[0.625rem] font-semibold tabular-nums text-text-primary">
        {value}
      </strong>
    </div>
  );
}

export function TradeQuoteSummary({ side, symbol, quoteView }: { side: TradeSide; symbol: string; quoteView: TradeQuoteView }) {
  const { quote, minimumReceive, points } = quoteView;
  const receiveAsset = side === "buy" ? symbol : "ETH";

  let pointsLabel = "Enter amount";
  if (points.reason === "eligible") pointsLabel = `+${points.points} Points`;
  if (points.reason === "minimum") pointsLabel = `Add ${formatTradeUsd(points.amountNeededUsd)}`;
  if (points.reason === "daily-cap") pointsLabel = "Daily cap reached";

  return (
    <section aria-label="Trade quote" className="min-w-0 rounded-[0.625rem] border border-border bg-[#0d0e10] p-3.5" data-testid="trade-quote-summary">
      <QuoteRow label="Estimated receive" value={quote ? formatTradeAsset(quote.estimatedReceive, receiveAsset) : `0 ${receiveAsset}`} testId="estimated-receive" />
      <QuoteRow label="Minimum receive" value={quote ? formatTradeAsset(minimumReceive, receiveAsset) : `0 ${receiveAsset}`} testId="minimum-receive" />
      <QuoteRow label="Total trading fee" value={quote ? `${formatTradeAsset(quote.fees.totalFeeEth, "ETH")} · ${quote.fees.totalFeePercent.toFixed(2)}%` : "—"} testId="total-trading-fee" />
      <QuoteRow label="Price impact" value={quote ? `${Math.min(999, quote.priceImpactPercent).toFixed(2)}%` : "—"} testId="price-impact" />
      <QuoteRow label="Points eligibility" value={pointsLabel} testId="points-eligibility" />
    </section>
  );
}
