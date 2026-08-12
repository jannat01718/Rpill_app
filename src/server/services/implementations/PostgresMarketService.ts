import { ApiConflictError } from "@/server/api/errors";
import { query } from "@/server/db/pool";
import { networkIdForChain, rawToNumber } from "@/server/db/helpers";
import type { MarketService } from "@/server/services/contracts";
import type { MarketToken, MarketTokenStatus } from "@/features/market/types";
import type { TokenWorkspaceData } from "@/features/token-workspace/types";
import { tokenEconomics } from "@/config/economics";
import { getObjectStorage } from "@/server/storage/factory";
import { getVerifiedEthUsdPrice } from "@/server/integrations/evm/oracle";

interface TokenRow {
  id: string; chain_id: string | number; contract_address: `0x${string}`; creator_address: `0x${string}` | null;
  name: string; symbol: string; description: string; decimals: number; total_supply_raw: string; launch_mode: string; status: string;
  website_url: string | null; x_url: string | null; telegram_url: string | null; avatar: string; tags: string[]; verified: boolean;
  artwork_object_key: string | null;
  price_usd: string | null; market_cap_usd: string | null; volume_24h_usd: string | null; holders: string | number | null;
  curve_progress_bps: number | null; captured_at: Date | null; price_24h_ago: string | null;
}

function publicStatus(status: string): MarketTokenStatus {
  if (status === "new") return "New";
  if (status === "graduating") return "Graduating";
  if (status === "migrating") return "Migrating";
  if (status === "dex") return "DEX";
  return "Live";
}
function num(value: string | number | null | undefined) { const n = Number(value ?? 0); return Number.isFinite(n) ? n : 0; }

function toMarketToken(row: TokenRow, artworkUrl?:string): MarketToken | null {
  const networkId = networkIdForChain(Number(row.chain_id));
  if (!networkId) return null;
  const price = num(row.price_usd); const previous = num(row.price_24h_ago);
  return {
    name: row.name, symbol: row.symbol.toUpperCase(), avatar: artworkUrl || row.avatar || row.symbol.slice(0, 1).toUpperCase(), networkId,
    creator: row.creator_address ?? "Unknown",
    priceUsd: price, change24h: previous > 0 ? ((price - previous) / previous) * 100 : 0,
    marketCapUsd: num(row.market_cap_usd), volume24hUsd: num(row.volume_24h_usd), holders: num(row.holders),
    curveProgress: num(row.curve_progress_bps) / 100, status: publicStatus(row.status), tags: row.tags ?? [], verified: row.verified,
  };
}

const TOKEN_SELECT = `
SELECT t.id,t.chain_id,t.contract_address,w.wallet_address AS creator_address,t.name,t.symbol,t.description,t.decimals,t.total_supply_raw,
 t.launch_mode,t.status,t.website_url,t.x_url,t.telegram_url,t.artwork_object_key,t.avatar,t.tags,t.verified,
 latest.price_usd,latest.market_cap_usd,latest.volume_24h_usd,latest.holders,latest.curve_progress_bps,latest.captured_at,
 prev.price_usd AS price_24h_ago
FROM tokens t
LEFT JOIN wallet_identities w ON w.id=t.creator_wallet_id
LEFT JOIN LATERAL (SELECT * FROM token_market_snapshots s WHERE s.token_id=t.id ORDER BY captured_at DESC LIMIT 1) latest ON true
LEFT JOIN LATERAL (SELECT price_usd FROM token_market_snapshots p WHERE p.token_id=t.id AND p.captured_at <= now()-interval '24 hours' ORDER BY captured_at DESC LIMIT 1) prev ON true`;

export class PostgresMarketService implements MarketService {
  private async artworkUrl(row:TokenRow):Promise<string|undefined>{if(!row.artwork_object_key)return undefined;try{return await getObjectStorage().createReadUrl(row.artwork_object_key,3600);}catch{return undefined;}}
  async listTokens(): Promise<readonly MarketToken[]> {
    const result = await query<TokenRow>(`${TOKEN_SELECT} WHERE t.status <> 'paused' ORDER BY COALESCE(latest.market_cap_usd,0) DESC,t.created_at DESC LIMIT 500`);
    const mapped=await Promise.all(result.rows.map(async row=>toMarketToken(row,await this.artworkUrl(row))));
    return mapped.filter((value): value is MarketToken => Boolean(value));
  }

  async getTokenWorkspace(symbol: string): Promise<TokenWorkspaceData | null> {
    const result = await query<TokenRow>(`${TOKEN_SELECT} WHERE upper(t.symbol)=upper($1) ORDER BY t.created_at DESC LIMIT 2`, [symbol]);
    if (result.rows.length > 1) throw new ApiConflictError("The token symbol exists on more than one chain; a chain-qualified route is required.");
    const row = result.rows[0]; if (!row) return null;
    const market = toMarketToken(row,await this.artworkUrl(row)); if (!market) return null;
    const creator = row.creator_address ?? null;
    const snapshots = await query<{ captured_at: Date; price_usd: string | null }>(`SELECT captured_at,price_usd FROM token_market_snapshots WHERE token_id=$1 AND price_usd IS NOT NULL AND price_usd>=0 ORDER BY captured_at DESC LIMIT 48`, [row.id]);
    const trades=await query<{id:string;side:"buy"|"sell";wallet_address:string|null;token_amount_raw:string;eth_amount_raw:string;transaction_hash:string;finality:"unconfirmed"|"confirmed"|"finalized";occurred_at:Date}>(`SELECT tr.id,tr.side,w.wallet_address,tr.token_amount_raw::text,tr.eth_amount_raw::text,tr.transaction_hash,tr.finality,tr.occurred_at FROM trades tr LEFT JOIN wallet_identities w ON w.id=tr.wallet_identity_id WHERE tr.token_id=$1 AND tr.finality<>'removed' ORDER BY tr.occurred_at DESC LIMIT 50`,[row.id]);
    const net = await query<{ net_eth_raw: string }>(`SELECT COALESCE(SUM(CASE WHEN side='buy' THEN eth_amount_raw ELSE -eth_amount_raw END),0)::text AS net_eth_raw FROM trades WHERE token_id=$1 AND finality IN ('confirmed','finalized')`, [row.id]);
    const launch = await query<{ request_json: any }>(`SELECT request_json FROM token_launches WHERE token_id=$1 ORDER BY created_at DESC LIMIT 1`, [row.id]);
    const request = launch.rows[0]?.request_json ?? {};
    let oracleEthUsd:number|undefined;try{oracleEthUsd=(await getVerifiedEthUsdPrice(Number(row.chain_id))).value;}catch{oracleEthUsd=undefined;}
    const netEth = rawToNumber(net.rows[0]?.net_eth_raw ?? "0", 18);
    const progress = market.curveProgress;
    return {
      market, contractAddress: row.contract_address, creatorAddress: creator, description: row.description, launchMode: row.launch_mode,
      totalSupply: rawToNumber(row.total_supply_raw, row.decimals),
      bondingCurveAllocationPercent: Number(request?.allocation?.curveAllocationPercent ?? tokenEconomics.fairLaunchCurveAllocationPercent),
      dexLiquidityAllocationPercent: Number(request?.allocation?.dexLiquidityAllocationPercent ?? tokenEconomics.dexLiquidityAllocationPercent),
      graduationTargetEth: tokenEconomics.graduationTargetEth, snapshotFdvUsd: market.marketCapUsd,
      links: { ...(row.website_url ? { website: row.website_url } : {}), ...(row.x_url ? { x: row.x_url } : {}), ...(row.telegram_url ? { telegram: row.telegram_url } : {}) },
      verificationDisclosure: "Values are served from Rpill's indexed PostgreSQL state. On-chain finality depends on the configured indexer and recorded event finality.",
      immutableLaunchConfig: [
        { label: "Supply", value: `${rawToNumber(row.total_supply_raw, row.decimals).toLocaleString()} ${row.symbol}` },
        { label: "Launch mode", value: row.launch_mode }, { label: "Chain", value: market.networkId },
      ],
      priceSeries: snapshots.rows.reverse().map((point) => ({ label: point.captured_at.toISOString(), value: num(point.price_usd) })),
      trades:trades.rows.map(trade=>({id:trade.id,side:trade.side,wallet:trade.wallet_address??"Unknown",tokenAmount:rawToNumber(trade.token_amount_raw,row.decimals),ethAmount:rawToNumber(trade.eth_amount_raw,18),transactionHash:trade.transaction_hash,finality:trade.finality,occurredAtIso:trade.occurred_at.toISOString()})),
      holders: { reportedHolders: market.holders, maxWalletPolicy: request?.configuration?.maxWalletProtection ? "1% first 24h" : "No launch max-wallet policy", curveInventorySoldPercent: progress },
      curve: {
        virtualTokenReserve: 0, virtualEthReserve: 0, invariant: 0, curveInventoryRemainingPercent: Math.max(0,100-progress),
        currentPriceUsd: market.priceUsd, currentNetEthReserve: netEth, graduationTargetEth: tokenEconomics.graduationTargetEth,
        ...(oracleEthUsd ? { oracleEthUsd } : {}), oracleSnapshot: oracleEthUsd ? "Verified on-chain ETH/USD oracle" : "Oracle unavailable", migrationTrigger: `${tokenEconomics.graduationTargetEth} ETH net curve reserve`,
      },
      liquidity: {
        dexTokenReserve: 0, netCurveEth: netEth, migrationStatus: row.status, openingLiquidity: "Derived only after migration events are indexed",
        reserveReconciliation: "Pending indexed DEX reserve data", lockStatus: `Configured launch lock target: ${tokenEconomics.liquidityLockDays} days`,
      },
    };
  }
}
