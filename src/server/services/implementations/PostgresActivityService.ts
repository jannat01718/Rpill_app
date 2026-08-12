import type { ActivityService } from "@/server/services/contracts";
import type { ActivityEvent, ActivitySnapshot } from "@/features/activity/types";
import { query } from "@/server/db/pool";
import { networkNameForChain, rawToNumber } from "@/server/db/helpers";

interface Row { id: string; event_type: "buy"|"sell"|"launch"|"reward"; chain_id: string|number; wallet_address: string|null; symbol: string|null; amount_raw: string|null; points: number|null; occurred_at: Date; detail: string; }
export class PostgresActivityService implements ActivityService {
  async getSnapshot(): Promise<ActivitySnapshot> {
    const result = await query<Row>(`
      SELECT 'trade:'||tr.id AS id,tr.side AS event_type,tr.chain_id,w.wallet_address,t.symbol,tr.eth_amount_raw::text AS amount_raw,NULL::int AS points,tr.occurred_at,
             tr.venue||' · '||tr.finality AS detail
      FROM trades tr JOIN tokens t ON t.id=tr.token_id LEFT JOIN wallet_identities w ON w.id=tr.wallet_identity_id
      WHERE tr.finality IN ('confirmed','finalized')
      UNION ALL
      SELECT 'launch:'||l.id,'launch',l.chain_id,w.wallet_address,l.requested_symbol,NULL,NULL,l.created_at,l.execution_status
      FROM token_launches l JOIN wallet_identities w ON w.id=l.creator_wallet_id
      UNION ALL
      SELECT 'reward:'||r.id,'reward',11155111,w.wallet_address,NULL,NULL,r.points,r.occurred_at,r.source_type||':'||r.source_key
      FROM reward_points_ledger r JOIN wallet_identities w ON w.id=r.wallet_identity_id
      ORDER BY occurred_at DESC LIMIT 100`);
    const events: ActivityEvent[] = result.rows.map((row) => ({
      id: row.id, type: row.event_type,
      title: row.event_type === "launch" ? `Launched ${row.symbol ?? "token"}` : row.event_type === "reward" ? "Rewards activity" : `${row.event_type === "buy" ? "Buy" : "Sell"} ${row.symbol ?? "token"}`,
      detail: row.detail,
      value: row.amount_raw ? `${rawToNumber(row.amount_raw,18).toLocaleString(undefined,{maximumFractionDigits:6})} ETH` : row.points !== null ? `${row.points > 0 ? "+" : ""}${row.points} Points` : "—",
      timeIso: row.occurred_at.toISOString(), wallet: row.wallet_address ?? "System",
      ...(row.symbol ? { tokenSymbol: row.symbol } : {}), network: networkNameForChain(Number(row.chain_id)), verification: row.event_type === "reward" ? "backend" : "onchain",
    }));
    return { events, updatedAtIso: new Date().toISOString(), integrationMode: "indexer" };
  }
}
