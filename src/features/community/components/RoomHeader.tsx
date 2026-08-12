import Link from "next/link";
import { ActivityIcon, RoomsIcon } from "@/components/icons/AppIcons";
import { Badge, Progress } from "@/components/ui";
import { supportedNetworks } from "@/config/networks";
import type { CommunityRoom } from "../types";

export function RoomHeader({ room }: { room: CommunityRoom }) {
  const network = supportedNetworks.find((item) => item.id === room.networkId);
  const positive = room.change24h >= 0;

  return (
    <section className="rp-panel relative min-w-0 overflow-hidden p-4 sm:p-5">
      <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-primary/[0.06] blur-3xl" />
      <div className="relative z-10">
        <Link href="/rooms" className="inline-flex min-h-10 items-center font-mono text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-text-muted hover:text-text-primary">← All rooms</Link>
        <div className="mt-1 flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded-[0.875rem] border border-border-strong bg-gradient-to-br from-primary/15 to-black/30 text-xl font-bold text-secondary">{room.avatar}</span>
            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h1 className="truncate text-[1.35rem] font-semibold tracking-[-0.04em] text-text-primary sm:text-[1.7rem]">{room.tokenName}</h1>
                <Badge tone="primary">${room.symbol}</Badge>
                <Badge tone="success">Live</Badge>
              </div>
              <p className="mt-1.5 font-mono text-[0.625rem] text-text-muted">{network?.name ?? room.networkId} · {room.memberCount.toLocaleString("en-US")} members · <span className="text-success">{room.onlineCount.toLocaleString("en-US")} online</span></p>
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 lg:w-[23rem]">
            <div className="rounded-[0.625rem] border border-border bg-black/10 p-3">
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-text-muted">24h</p>
              <p className={`mt-1.5 text-[0.75rem] font-semibold ${positive ? "text-success" : "text-danger"}`}>{positive ? "+" : ""}{room.change24h.toFixed(2)}%</p>
            </div>
            <div className="rounded-[0.625rem] border border-border bg-black/10 p-3">
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-text-muted">Members</p>
              <p className="mt-1.5 text-[0.75rem] font-semibold text-text-primary">{room.memberCount.toLocaleString("en-US")}</p>
            </div>
            <div className="col-span-2 rounded-[0.625rem] border border-border bg-black/10 p-3 sm:col-span-1">
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-text-muted">Online</p>
              <p className="mt-1.5 text-[0.75rem] font-semibold text-success">{room.onlineCount.toLocaleString("en-US")}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid min-w-0 gap-2 rounded-[0.75rem] border border-border bg-black/10 p-3.5">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[0.625rem] text-text-muted"><ActivityIcon size={15} /><span>Curve progress</span></div>
            <span className="font-mono text-[0.625rem] font-semibold text-secondary">{room.curveProgress.toFixed(0)}%</span>
          </div>
          <Progress value={room.curveProgress} label={`${room.symbol} curve progress`} />
        </div>
      </div>
    </section>
  );
}
