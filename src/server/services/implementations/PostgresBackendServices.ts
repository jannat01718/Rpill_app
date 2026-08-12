import type { RpillBackendServices } from "@/server/services/contracts";
import { PostgresAuthRepository } from "@/server/db/repositories/PostgresAuthRepository";
import { PostgresAuthService } from "./PostgresAuthService";
import { PostgresMarketService } from "./PostgresMarketService";
import { PostgresActivityService } from "./PostgresActivityService";
import { PostgresLeaderboardService } from "./PostgresLeaderboardService";
import { PostgresCommunityService } from "./PostgresCommunityService";
import { PostgresRewardsService } from "./PostgresRewardsService";
import { PostgresAccountService } from "./PostgresAccountService";
import { PostgresLaunchService } from "./PostgresLaunchService";
import { PostgresAdminService } from "./PostgresAdminService";
import { PostgresExecutionService } from "./PostgresExecutionService";

export function createPostgresBackendServices(): RpillBackendServices {
  const authRepository = new PostgresAuthRepository();
  return {
    auth: new PostgresAuthService(authRepository), market: new PostgresMarketService(), activity: new PostgresActivityService(),
    leaderboard: new PostgresLeaderboardService(), community: new PostgresCommunityService(), rewards: new PostgresRewardsService(),
    account: new PostgresAccountService(), launch: new PostgresLaunchService(), admin: new PostgresAdminService(), execution: new PostgresExecutionService(),
  };
}
