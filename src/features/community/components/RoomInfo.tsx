import { ShieldIcon, UserIcon } from "@/components/icons/AppIcons";
import { AddressCopy } from "@/components/ui";
import type { CommunityRoomDetail } from "../types";

export function RoomInfo({ detail }: { detail: CommunityRoomDetail }) {
  return (
    <aside className="grid min-w-0 gap-3 xl:sticky xl:top-[5.25rem]">
      <section className="rp-panel min-w-0 overflow-hidden">
        <header className="border-b border-border px-4 py-4">
          <h2 className="text-[0.875rem] font-semibold text-text-primary">Room information</h2>
          <p className="mt-1 text-[0.625rem] text-text-muted">Community identity and room controls.</p>
        </header>
        <div className="grid gap-0 p-4">
          <div className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2.5 border-b border-border pb-3">
            <span className="grid size-8 place-items-center rounded-[0.5625rem] border border-border bg-background-raised text-secondary"><UserIcon size={15} /></span>
            <div className="min-w-0"><p className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-text-muted">Creator</p><AddressCopy value={detail.room.creator} className="mt-1.5" /></div>
          </div>
          <div className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2.5 py-3">
            <span className="grid size-8 place-items-center rounded-[0.5625rem] border border-border bg-background-raised text-secondary"><ShieldIcon size={15} /></span>
            <div className="min-w-0"><p className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-text-muted">Room policy</p><p className="mt-1.5 text-[0.625rem] leading-4 text-text-secondary">Token discussion, launch mechanics and verifiable updates. Spam, impersonation and abuse are not permitted.</p></div>
          </div>
        </div>
      </section>

      <section className="rounded-[0.75rem] border border-warning/20 bg-warning/[0.045] p-3.5">
        <p className="text-[0.625rem] font-semibold text-warning">Community service status</p>
        <p className="mt-1.5 text-[0.625rem] leading-4 text-text-muted">Room persistence, identity enforcement, rate limits and moderation are enforced by the active community service.</p>
      </section>
    </aside>
  );
}
