import { TokenWorkspacePage } from "@/features/token-workspace";
import type { TradeSide } from "@/features/trading";

export const dynamic = "force-dynamic";

export default async function TokenPage({
  params,
  searchParams,
}: {
  params: Promise<{ symbol: string }>;
  searchParams: Promise<{ trade?: string }>;
}) {
  const [{ symbol }, query] = await Promise.all([params, searchParams]);
  const initialTradeSide: TradeSide = query.trade === "sell" ? "sell" : "buy";
  return <TokenWorkspacePage symbol={decodeURIComponent(symbol)} initialTradeSide={initialTradeSide} />;
}
