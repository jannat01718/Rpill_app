import { BackendUnavailableError } from "@/server/api/errors";
import type { RpillBackendServices } from "@/server/services/contracts";
import { ensureDefaultInfrastructure } from "./defaultInfrastructure";
import { createPostgresBackendServices } from "@/server/services/implementations/PostgresBackendServices";

function unavailable(integration: string): never { throw new BackendUnavailableError(integration); }
const unavailableServices: RpillBackendServices = {
  auth:{issueChallenge:async()=>unavailable("wallet authentication persistence"),verifyChallenge:async()=>unavailable("wallet authentication persistence")},
  market:{listTokens:async()=>unavailable("market/indexer backend"),getTokenWorkspace:async()=>unavailable("market/indexer backend")},
  activity:{getSnapshot:async()=>unavailable("chain indexer")},leaderboard:{getSnapshot:async()=>unavailable("leaderboard backend")},
  community:{listRooms:async()=>unavailable("community backend"),listPulse:async()=>unavailable("community backend"),getVerifiedTrades24h:async()=>unavailable("community backend"),getRoom:async()=>unavailable("community backend"),sendMessage:async()=>unavailable("community backend"),markRoomRead:async()=>unavailable("community backend"),setFollowing:async()=>unavailable("community backend"),reportMessage:async()=>unavailable("community backend")},
  rewards:{getSnapshot:async()=>unavailable("rewards backend"),verifyTask:async()=>unavailable("social verification backend")},
  account:{getSnapshot:async()=>unavailable("portfolio/indexer backend")},launch:{submit:async()=>unavailable("token factory execution")},
  admin:{authorize:async()=>unavailable("trusted admin authorization"),getSnapshot:async()=>unavailable("admin backend"),execute:async()=>unavailable("trusted admin write backend")},
  execution:{prepareLaunch:async()=>unavailable("contract execution module"),prepareTrade:async()=>unavailable("contract execution module"),prepareClaim:async()=>unavailable("contract execution module"),prepareReleaseVesting:async()=>unavailable("contract execution module"),recordSubmission:async()=>unavailable("contract execution module")},
};
let activeServices:RpillBackendServices|null=null;
export function configureBackendServices(services:RpillBackendServices):void{activeServices=services;}
export function getBackendServices():RpillBackendServices{
  if(activeServices)return activeServices;
  if(process.env.DATABASE_URL?.trim()){
    ensureDefaultInfrastructure();
    activeServices=createPostgresBackendServices();
    return activeServices;
  }
  return unavailableServices;
}
