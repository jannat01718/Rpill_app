import { Button } from "@/components/ui";
import type { TradeSide } from "../types";

export function TradeSubmitButton({
  side,
  walletConnected,
  migratedToDex,
  networkMismatch,
  targetNetworkName,
  canReview,
  hasAmount,
  onConnect,
  onSwitchNetwork,
  onReview,
}: {
  side: TradeSide;
  walletConnected: boolean;
  migratedToDex: boolean;
  networkMismatch: boolean;
  targetNetworkName: string;
  canReview: boolean;
  hasAmount: boolean;
  onConnect: () => void;
  onSwitchNetwork: () => void;
  onReview: () => void;
}) {
  if (migratedToDex) {
    return <Button className="w-full" disabled>Curve trading closed</Button>;
  }

  if (!walletConnected) {
    return <Button className="w-full" onClick={onConnect}>Connect wallet</Button>;
  }

  if (networkMismatch) {
    return <Button className="w-full" onClick={onSwitchNetwork}>Switch to {targetNetworkName}</Button>;
  }

  return (
    <Button className="w-full" disabled={!canReview} onClick={onReview}>
      {hasAmount ? `Review ${side}` : "Enter amount"}
    </Button>
  );
}
