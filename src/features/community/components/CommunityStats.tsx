import { ActivityIcon, BellIcon, RoomsIcon, UserIcon } from "@/components/icons/AppIcons";
import type { CommunityStatsSnapshot } from "../types";

const items = [
  { key: "liveRooms", label: "Live rooms", icon: RoomsIcon },
  { key: "onlineMembers", label: "Online now", icon: UserIcon },
  { key: "verifiedTrades24h", label: "Verified trades", icon: ActivityIcon },
  { key: "unreadMessages", label: "Unread", icon: BellIcon },
] as const;

export function CommunityStats({ stats }: { stats: CommunityStatsSnapshot }) {
  return (
    <section className="rp-panel grid min-w-0 grid-cols-2 overflow-hidden lg:grid-cols-4" aria-label="Community statistics">
      {items.map((item, index) => {
        const Icon = item.icon;
        return (
          <article key={item.key} className={`flex min-h-[6.75rem] min-w-0 items-center gap-3 p-4 sm:p-[1.125rem] ${index % 2 === 0 ? "border-r border-border" : ""} ${index < 2 ? "border-b border-border lg:border-b-0" : ""} ${index === 1 ? "lg:border-r" : ""} ${index === 2 ? "lg:border-r" : ""}`}>
            <span className="grid size-10 shrink-0 place-items-center rounded-[0.75rem] border border-primary/15 bg-gradient-to-br from-primary/10 to-secondary/5 text-secondary">
              <Icon size={18} />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[0.625rem] font-semibold uppercase tracking-[0.07em] text-text-muted">{item.label}</p>
              <p className="mt-1.5 break-words text-[1.35rem] font-semibold tracking-[-0.04em] text-text-primary sm:text-[1.5rem]">{stats[item.key].toLocaleString("en-US")}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}
