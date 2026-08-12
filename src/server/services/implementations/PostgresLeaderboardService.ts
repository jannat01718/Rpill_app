import type { LeaderboardService } from "@/server/services/contracts";
import type { LeaderboardSnapshot } from "@/features/leaderboard/types";
import { query } from "@/server/db/pool";
import { shortenAddress } from "@/server/db/helpers";
import { rawToNumber } from "@/server/db/helpers";
import { getVerifiedEthUsdPrice } from "@/server/integrations/evm/oracle";

export class PostgresLeaderboardService implements LeaderboardService {
  async getSnapshot(): Promise<LeaderboardSnapshot> {
    const result = await query<{
      id:string;wallet_address:string;transactions:string;launches:string;points:string;volume_eth_raw:string;
    }>(`
      WITH trade_stats AS (
        SELECT wallet_identity_id,COUNT(*)::bigint transactions,COALESCE(SUM(eth_amount_raw),0)::numeric volume_eth_raw
        FROM trades WHERE wallet_identity_id IS NOT NULL AND finality IN ('confirmed','finalized') GROUP BY wallet_identity_id
      ), launch_stats AS (
        SELECT creator_wallet_id wallet_identity_id,COUNT(*)::bigint launches FROM token_launches WHERE execution_status IN ('submitted','confirmed') GROUP BY creator_wallet_id
      ), point_stats AS (
        SELECT wallet_identity_id,COALESCE(SUM(points),0)::bigint points FROM reward_points_ledger GROUP BY wallet_identity_id
      )
      SELECT w.id,w.wallet_address,COALESCE(t.transactions,0)::text transactions,COALESCE(l.launches,0)::text launches,
             COALESCE(p.points,0)::text points,COALESCE(t.volume_eth_raw,0)::text volume_eth_raw
      FROM wallet_identities w
      LEFT JOIN trade_stats t ON t.wallet_identity_id=w.id LEFT JOIN launch_stats l ON l.wallet_identity_id=w.id LEFT JOIN point_stats p ON p.wallet_identity_id=w.id
      WHERE COALESCE(t.transactions,0)+COALESCE(l.launches,0)+ABS(COALESCE(p.points,0)) > 0
      ORDER BY (COALESCE(p.points,0)+COALESCE(t.transactions,0)*10+COALESCE(l.launches,0)*250) DESC LIMIT 250`);
    let ethUsd=0;try{ethUsd=(await getVerifiedEthUsdPrice(11155111)).value;}catch{ethUsd=0;}return {
      integrationMode: "backend", updatedAtIso: new Date().toISOString(),
      participants: result.rows.map((row) => {
        const transactions=Number(row.transactions),launches=Number(row.launches),points=Number(row.points),volumeUsd=rawToNumber(row.volume_eth_raw,18)*ethUsd;
        return { id:row.id,name:shortenAddress(row.wallet_address),wallet:row.wallet_address,score:points+transactions*10+launches*250,volumeUsd,transactions,launches,points };
      }),
    };
  }
}
