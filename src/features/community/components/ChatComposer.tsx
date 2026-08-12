"use client";

import Link from "next/link";
import { BellIcon, WalletIcon } from "@/components/icons/AppIcons";
import { Button, Textarea } from "@/components/ui";
import type { CommunityMessage } from "../types";

export function ChatComposer({
  symbol,
  connected,
  isCreator,
  value,
  replyTo,
  announcementMode,
  status,
  onConnect,
  onShare,
  onChange,
  onCancelReply,
  onToggleAnnouncement,
  onSend,
}: {
  symbol: string;
  connected: boolean;
  isCreator: boolean;
  value: string;
  replyTo: CommunityMessage | null;
  announcementMode: boolean;
  status?: string;
  onConnect: () => void;
  onShare: () => void;
  onChange: (value: string) => void;
  onCancelReply: () => void;
  onToggleAnnouncement: () => void;
  onSend: () => void;
}) {
  return (
    <div className="grid min-w-0 gap-3 border-t border-border pt-4">
      {replyTo ? (
        <div className="flex min-w-0 items-center justify-between gap-3 rounded-[0.625rem] border border-border bg-background-raised p-3 text-[0.625rem] text-text-secondary">
          <span className="min-w-0 truncate">Replying to <strong className="text-text-primary">{replyTo.authorLabel}</strong>: {replyTo.body}</span>
          <Button variant="ghost" size="compact" className="shrink-0" onClick={onCancelReply}>Cancel</Button>
        </div>
      ) : null}

      {connected ? (
        <>
          <div className="rounded-[0.75rem] border border-border bg-black/[0.08] p-3">
            <Textarea
              label={announcementMode ? "Creator announcement" : "Message"}
              placeholder={announcementMode ? "Share a creator announcement" : `Message the $${symbol} community…`}
              value={value}
              maxLength={280}
              onChange={(event) => onChange(event.target.value)}
            />
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className="font-mono text-[0.625rem] text-text-muted">{value.length} / 280</span>
              <Button className="shrink-0" disabled={!value.trim() || value.length > 280} onClick={onSend}>Send message</Button>
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Link href={`/token/${encodeURIComponent(symbol)}?trade=buy#trade-panel`} className="inline-flex min-h-10 items-center rounded-control border border-success/25 bg-success/[0.07] px-3 text-[0.625rem] font-semibold text-success hover:bg-success/10">Buy ${symbol}</Link>
            <Link href={`/token/${encodeURIComponent(symbol)}?trade=sell#trade-panel`} className="inline-flex min-h-10 items-center rounded-control border border-danger/25 bg-danger/[0.07] px-3 text-[0.625rem] font-semibold text-danger hover:bg-danger/10">Sell ${symbol}</Link>
            <Button variant="secondary" size="compact" onClick={onShare}>Share position</Button>
            {isCreator ? <Button variant={announcementMode ? "primary" : "secondary"} size="compact" onClick={onToggleAnnouncement}><BellIcon size={14} />Announcement</Button> : null}
          </div>
        </>
      ) : (
        <button type="button" onClick={onConnect} className="flex min-h-[4.25rem] w-full items-center gap-3 rounded-[0.75rem] border border-border bg-background-raised p-4 text-left transition-colors hover:border-border-strong hover:bg-surface-raised">
          <span className="grid size-10 shrink-0 place-items-center rounded-[0.625rem] border border-primary/20 bg-primary/[0.07] text-secondary"><WalletIcon size={18} /></span>
          <span className="min-w-0">
            <strong className="block text-[0.75rem] text-text-primary">Connect wallet to join this room</strong>
            <small className="mt-1 block text-[0.625rem] leading-4 text-text-muted">Use your connected wallet identity to participate.</small>
          </span>
        </button>
      )}
      {status ? <p role="status" className="text-[0.625rem] leading-4 text-text-muted">{status}</p> : null}
    </div>
  );
}
