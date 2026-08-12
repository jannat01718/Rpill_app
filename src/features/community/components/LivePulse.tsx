import Link from "next/link";
import { ActivityIcon } from "@/components/icons/AppIcons";
import { Badge } from "@/components/ui";
import type { CommunityPulseItem } from "../types";

const toneMap = { neutral: "neutral", success: "success", warning: "warning" } as const;

export function LivePulse({ items }: { items: readonly CommunityPulseItem[] }) {
  return (
    <aside className="rp-panel min-w-0 overflow-hidden xl:sticky xl:top-[5.25rem]">
      <div className="flex min-h-[4.5rem] items-center justify-between gap-3 border-b border-border px-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="size-2 rounded-full bg-success shadow-[0_0_12px_rgba(86,200,139,0.55)]" aria-hidden="true" />
            <h2 className="text-[0.875rem] font-semibold text-text-primary">Live pulse</h2>
          </div>
          <p className="mt-1 text-[0.625rem] text-text-muted">Latest verified and community activity.</p>
        </div>
        <span className="font-mono text-[0.625rem] font-semibold text-success">Live feed</span>
      </div>
      <div className="grid p-3">
        {items.map((item, index) => (
          <Link key={item.id} href={`/rooms/${encodeURIComponent(item.roomSymbol)}`} className={`grid min-w-0 grid-cols-[2.125rem_minmax(0,1fr)] gap-2.5 py-3 ${index ? "border-t border-border" : ""}`}>
            <span className="grid size-[2.125rem] place-items-center rounded-[0.625rem] border border-border bg-background-raised text-secondary">
              <ActivityIcon size={15} />
            </span>
            <span className="min-w-0">
              <span className="flex min-w-0 items-center justify-between gap-2">
                <Badge tone={toneMap[item.tone]}>${item.roomSymbol}</Badge>
                <time className="shrink-0 font-mono text-[0.625rem] text-text-muted" dateTime={item.occurredAt}>{new Date(item.occurredAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })}</time>
              </span>
              <span className="mt-2 block truncate text-[0.6875rem] font-semibold text-text-primary">{item.label}</span>
              <span className="mt-1 block line-clamp-2 text-[0.625rem] leading-4 text-text-muted">{item.detail}</span>
            </span>
          </Link>
        ))}
      </div>
    </aside>
  );
}
