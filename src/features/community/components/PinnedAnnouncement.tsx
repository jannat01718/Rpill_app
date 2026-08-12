import { BellIcon } from "@/components/icons/AppIcons";
import type { CommunityMessage } from "../types";

export function PinnedAnnouncement({ message }: { message: CommunityMessage }) {
  return (
    <aside className="flex min-w-0 gap-3 rounded-[0.75rem] border border-primary/20 bg-primary/[0.055] p-3.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-[0.625rem] border border-primary/20 bg-primary/10 text-secondary"><BellIcon size={16} /></span>
      <div className="min-w-0">
        <p className="text-[0.6875rem] font-semibold text-text-primary">Pinned creator update</p>
        <p className="mt-1 break-words text-[0.6875rem] leading-5 text-text-secondary">{message.body}</p>
      </div>
    </aside>
  );
}
