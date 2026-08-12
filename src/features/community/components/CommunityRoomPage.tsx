import { ServiceUnavailable } from "@/components/ui";
import { RpillApiClientError } from "@/lib/api/rpillApiClient";
import { communityAdapter } from "../adapters/CommunityAdapter";
import { RoomHeader } from "./RoomHeader";
import { RoomInfo } from "./RoomInfo";
import { TokenChat } from "./TokenChat";
import { CommunityReadMarker } from "./CommunityReadMarker";

export async function CommunityRoomPage({ symbol }: { symbol: string }) {
  let detail;
  try {
    detail = await communityAdapter.getRoom(symbol);
  } catch (error) {
    if (!(error instanceof RpillApiClientError)) throw error;
    return <ServiceUnavailable title="Community room is unavailable" />;
  }
  if (!detail) {
    return (
      <div className="rp-panel min-w-0 p-6">
        <h1 className="text-xl font-bold text-text-primary">Room not found</h1>
        <p className="mt-2 text-sm text-text-secondary">No room exists for “{symbol}”.</p>
      </div>
    );
  }


  return (
    <div className="min-w-0" data-testid="community-room-page">
      <CommunityReadMarker symbol={detail.room.symbol} />
      <div className="grid min-w-0 gap-4">
        <RoomHeader room={detail.room} />
        <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
          <TokenChat detail={detail} />
          <RoomInfo detail={detail} />
        </div>
      </div>
    </div>
  );
}
