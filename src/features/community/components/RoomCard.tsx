import Link from "next/link";
import { ActivityIcon, RoomsIcon } from "@/components/icons/AppIcons";
import { Badge, Progress } from "@/components/ui";
import { supportedNetworks } from "@/config/networks";
import type { CommunityRoom } from "../types";

export function RoomCard({ room }: { room: CommunityRoom }) {
  const network = supportedNetworks.find((item) => item.id === room.networkId);
  const positive = room.change24h >= 0;

  return (
    <Link href={`/rooms/${encodeURIComponent(room.symbol)}`} className="rp-panel group block min-w-0 p-4 transition-all hover:-translate-y-0.5 hover:border-border-strong hover:bg-[linear-gradient(180deg,#17181b,#111214)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:p-[1.125rem]">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-[0.75rem] border border-border-strong bg-gradient-to-br from-primary/15 to-black/30 text-lg font-bold text-secondary" aria-hidden="true">{room.avatar}</span>
          <div className="min-w-0">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h3 className="min-w-0 truncate text-[0.875rem] font-semibold text-text-primary">{room.tokenName}</h3>
              <Badge tone="primary">${room.symbol}</Badge>
            </div>
            <p className="mt-1.5 truncate font-mono text-[0.625rem] text-text-muted">{network?.name ?? room.networkId} · {room.memberCount.toLocaleString("en-US")} members</p>
          </div>
        </div>
        {room.unreadCount > 0 ? <span className="grid min-h-6 min-w-6 shrink-0 place-items-center rounded-full bg-primary px-1.5 font-mono text-[0.625rem] font-bold text-white">{room.unreadCount > 99 ? "99+" : room.unreadCount}</span> : null}
      </div>

      <div className="mt-4 grid grid-cols-3 overflow-hidden rounded-[0.625rem] border border-border bg-black/10">
        <div className="p-2.5 text-center">
          <p className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-text-muted">Online</p>
          <p className="mt-1.5 text-[0.6875rem] font-semibold text-success">{room.onlineCount.toLocaleString("en-US")}</p>
        </div>
        <div className="border-x border-border p-2.5 text-center">
          <p className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-text-muted">24h</p>
          <p className={`mt-1.5 text-[0.6875rem] font-semibold ${positive ? "text-success" : "text-danger"}`}>{positive ? "+" : ""}{room.change24h.toFixed(2)}%</p>
        </div>
        <div className="p-2.5 text-center">
          <p className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-text-muted">Curve</p>
          <p className="mt-1.5 text-[0.6875rem] font-semibold text-text-secondary">{room.curveProgress.toFixed(0)}%</p>
        </div>
      </div>

      <div className="mt-3.5 flex min-w-0 gap-2.5 border-t border-white/[0.055] pt-3.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-[0.5625rem] border border-border bg-background-raised text-secondary">
          {room.latestMessagePreview.toLowerCase().includes("trade") ? <ActivityIcon size={15} /> : <RoomsIcon size={15} />}
        </span>
        <div className="min-w-0">
          <p className="text-[0.625rem] font-semibold text-text-primary">Latest room activity</p>
          <p className="mt-1 line-clamp-2 text-[0.625rem] leading-4 text-text-muted">{room.latestMessagePreview}</p>
        </div>
      </div>

      <div className="mt-3.5 grid min-w-0 gap-1.5">
        <div className="flex min-w-0 items-center justify-between gap-3 font-mono text-[0.625rem] text-text-muted">
          <span>Curve progress</span>
          <span className="shrink-0 font-semibold text-secondary">{room.curveProgress.toFixed(0)}%</span>
        </div>
        <Progress value={room.curveProgress} label={`${room.symbol} curve progress`} />
      </div>
    </Link>
  );
}
