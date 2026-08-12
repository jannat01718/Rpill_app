import { TokenCard } from "@/features/market/components/TokenCard";
import type { CreatedTokenRecord } from "../types";

export function CreatedTokens({ records }: { records: readonly CreatedTokenRecord[] }) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2" data-testid="created-tokens">
      {records.map((record) => <TokenCard key={record.token.symbol} token={record.token} />)}
    </div>
  );
}
