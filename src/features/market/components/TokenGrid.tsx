import { EmptyState } from "@/components/ui";
import type { MarketToken } from "../types";
import { TokenCard } from "./TokenCard";

export function TokenGrid({ tokens }: { tokens: readonly MarketToken[] }) {
  if (!tokens.length) {
    return (
      <EmptyState
        title="No matching tokens"
        description="Adjust the search query or filters to see more launches."
        className="col-span-full"
      />
    );
  }

  return (
    <div className="grid min-w-0 grid-cols-1 gap-[0.875rem] lg:grid-cols-2" data-testid="token-grid">
      {tokens.map((token) => <TokenCard key={token.symbol} token={token} />)}
    </div>
  );
}
