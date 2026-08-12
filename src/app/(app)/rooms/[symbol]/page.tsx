import { CommunityRoomPage } from "@/features/community";

export const dynamic = "force-dynamic";

export default async function RoomPage({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  return <CommunityRoomPage symbol={decodeURIComponent(symbol)} />;
}
