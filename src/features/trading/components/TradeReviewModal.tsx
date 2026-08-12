import { Button, Modal } from "@/components/ui";
import { formatTradeAsset } from "../format";
import type { TradeQuoteView, TradeSide } from "../types";

export function TradeReviewModal({
  open,
  onOpenChange,
  side,
  symbol,
  quoteView,
  mevEnabled,
  executing,
  executionMessage,
  onExecute,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side: TradeSide;
  symbol: string;
  quoteView: TradeQuoteView;
  mevEnabled: boolean;
  executing: boolean;
  executionMessage: string | null;
  onExecute: () => void;
}) {
  const quote = quoteView.quote;
  if (!quote) return null;
  const inputAsset = side === "buy" ? "ETH" : symbol;
  const receiveAsset = side === "buy" ? symbol : "ETH";

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={`Review ${side}`}
      description="Review the quote before your connected wallet signs the production transaction intent."
      footer={
        <div className="grid min-w-0 gap-2 sm:grid-cols-2">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>Back</Button>
          <Button loading={executing} disabled={executing} onClick={onExecute}>Submit transaction</Button>
        </div>
      }
    >
      <div className="grid min-w-0 gap-3 text-sm">
        <div className="grid min-w-0 grid-cols-2 gap-3 rounded-control border border-border bg-background-raised p-3">
          <span className="text-text-muted">Input</span>
          <strong className="min-w-0 break-words text-right tabular-nums">{formatTradeAsset(quote.inputAmount, inputAsset)}</strong>
          <span className="text-text-muted">Estimated receive</span>
          <strong className="min-w-0 break-words text-right tabular-nums">{formatTradeAsset(quote.estimatedReceive, receiveAsset)}</strong>
          <span className="text-text-muted">Minimum receive</span>
          <strong className="min-w-0 break-words text-right tabular-nums">{formatTradeAsset(quoteView.minimumReceive, receiveAsset)}</strong>
          <span className="text-text-muted">MEV protection</span>
          <strong className="text-right">{mevEnabled ? "Enabled" : "Disabled"}</strong>
        </div>
        <p className="text-xs text-text-muted">Rpill prepares verified transaction data server-side; the connected wallet remains the only signer. No private key is sent to the server.</p>
        {executionMessage ? <p className="break-all text-xs text-text-secondary" role="status">{executionMessage}</p> : null}
      </div>
    </Modal>
  );
}
