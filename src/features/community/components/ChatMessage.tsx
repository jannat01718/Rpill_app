"use client";

import { ActivityIcon, BellIcon, RoomsIcon } from "@/components/icons/AppIcons";
import { Badge, Button } from "@/components/ui";
import type { CommunityMessage } from "../types";

export function ChatMessage({
  message,
  replyLabel,
  onReply,
  onReport,
}: {
  message: CommunityMessage;
  replyLabel?: string;
  onReply: (message: CommunityMessage) => void;
  onReport: (message: CommunityMessage) => void;
}) {
  const isVerified = message.kind === "verified-trade";
  const isAnnouncement = message.kind === "creator-announcement";

  return (
    <article className={`grid min-w-0 grid-cols-[2.25rem_minmax(0,1fr)] gap-3 rounded-[0.75rem] border p-3.5 ${isVerified ? "border-success/25 bg-success/[0.045]" : isAnnouncement ? "border-primary/20 bg-primary/[0.045]" : "border-border bg-black/[0.08]"}`}>
      <span className={`grid size-9 place-items-center rounded-[0.625rem] border ${isVerified ? "border-success/25 text-success" : isAnnouncement ? "border-primary/20 text-secondary" : "border-border text-text-muted"} bg-background-raised`}>
        {isVerified ? <ActivityIcon size={16} /> : isAnnouncement ? <BellIcon size={16} /> : <RoomsIcon size={16} />}
      </span>
      <div className="min-w-0">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="text-[0.6875rem] font-semibold text-text-primary">{message.authorLabel}</span>
          {isVerified ? <Badge tone="success">Verified trade</Badge> : null}
          {isAnnouncement ? <Badge tone="primary">Creator</Badge> : null}
          <time className="ml-auto shrink-0 font-mono text-[0.625rem] text-text-muted" dateTime={message.sentAt}>{new Date(message.sentAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })}</time>
        </div>
        {replyLabel ? <p className="mt-2 rounded-[0.5rem] border-l-2 border-border-strong bg-background-raised px-3 py-2 text-[0.625rem] text-text-muted">Replying to {replyLabel}</p> : null}
        <p className="mt-2 break-words text-[0.75rem] leading-5 text-text-secondary">{message.body}</p>
        {message.verifiedTrade ? <p className="mt-2 font-mono text-[0.625rem] font-semibold text-success">{message.verifiedTrade.side.toUpperCase()} · {message.verifiedTrade.amountLabel}</p> : null}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {!isVerified && !isAnnouncement ? <Button variant="ghost" size="compact" onClick={() => onReply(message)}>Reply</Button> : null}
          {message.canReport ? <Button variant="ghost" size="compact" onClick={() => onReport(message)}>Report</Button> : null}
        </div>
      </div>
    </article>
  );
}
