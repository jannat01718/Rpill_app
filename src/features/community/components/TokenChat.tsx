"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RoomsIcon } from "@/components/icons/AppIcons";
import { ensureBackendWalletSession } from "@/features/execution";
import { useRpillWallet } from "@/features/wallet";
import { communityAdapter } from "../adapters/CommunityAdapter";
import type { CommunityMessage, CommunityRoomDetail } from "../types";
import { ChatComposer } from "./ChatComposer";
import { ChatMessage } from "./ChatMessage";
import { PinnedAnnouncement } from "./PinnedAnnouncement";

export function TokenChat({ detail }: { detail: CommunityRoomDetail }) {
  const wallet = useRpillWallet();
  const [liveDetail, setLiveDetail] = useState(detail);
  const [replyTo, setReplyTo] = useState<CommunityMessage | null>(null);
  const [message, setMessage] = useState("");
  const [announcementMode, setAnnouncementMode] = useState(false);
  const [status, setStatus] = useState<string>();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => setLiveDetail(detail), [detail]);

  const refreshRoom = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const next = await communityAdapter.getRoom(detail.room.symbol);
      if (next) setLiveDetail(next);
    } catch {
      // Keep the last known room state if a background refresh fails.
    } finally {
      setRefreshing(false);
    }
  }, [detail.room.symbol, refreshing]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshRoom();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [refreshRoom]);

  const messagesById = useMemo(() => new Map(liveDetail.messages.map((item) => [item.id, item])), [liveDetail.messages]);
  const isCreator = Boolean(wallet.address && wallet.address.toLowerCase() === liveDetail.room.creator.toLowerCase());

  async function ensureSession() {
    if (!wallet.address || !wallet.chainId) throw new Error("Connect a supported wallet before using room actions.");
    const provider = await wallet.getProvider();
    await ensureBackendWalletSession(provider, wallet.address, wallet.chainId);
  }

  async function send() {
    if (!wallet.connected) {
      setStatus("Connect a wallet before sending a message.");
      return;
    }
    if (!message.trim()) {
      setStatus("Write a message before sending.");
      return;
    }

    try {
      await ensureSession();
      const result = await communityAdapter.sendMessage({
        roomSymbol: liveDetail.room.symbol,
        body: message,
        replyToId: replyTo?.id,
        asCreatorAnnouncement: isCreator && announcementMode,
      });
      setStatus(result.accepted ? "Message sent." : "Message was rejected.");
      if (result.accepted) {
        await refreshRoom();
        setMessage("");
        setReplyTo(null);
        setAnnouncementMode(false);
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Message could not be sent.");
    }
  }

  async function sharePosition() {
    try {
      await navigator.clipboard.writeText(`I am following $${liveDetail.room.symbol} on Rpill.`);
      setStatus("Position message copied.");
    } catch {
      setStatus("Clipboard access is unavailable.");
    }
  }

  async function connectWallet() {
    const connected = await wallet.connect();
    setStatus(connected ? "Wallet connected." : wallet.error ?? "Wallet connection was not completed.");
  }

  async function report(target: CommunityMessage) {
    try {
      await ensureSession();
      const result = await communityAdapter.reportMessage(target.id);
      setStatus(result.accepted ? "Report recorded for moderation." : "This message could not be reported.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "This message could not be reported.");
    }
  }

  async function toggleFollowing() {
    if (!wallet.connected) {
      setStatus("Connect a wallet before following this room.");
      return;
    }
    try {
      await ensureSession();
      const nextFollowing = !liveDetail.room.following;
      const result = await communityAdapter.setFollowing(liveDetail.room.symbol, nextFollowing);
      if (result.accepted) {
        setLiveDetail((current) => ({ ...current, room: { ...current.room, following: nextFollowing } }));
        setStatus(nextFollowing ? "Room followed." : "Room unfollowed.");
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Follow preference could not be updated.");
    }
  }

  return (
    <section className="rp-panel min-w-0 overflow-hidden">
      <header className="flex min-h-[4.5rem] min-w-0 items-center justify-between gap-3 border-b border-border px-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-[0.625rem] border border-primary/20 bg-primary/[0.07] text-secondary"><RoomsIcon size={17} /></span>
          <div className="min-w-0">
            <p className="truncate text-[0.75rem] font-semibold text-text-primary">${liveDetail.room.symbol} live room</p>
            <p className="mt-1 font-mono text-[0.625rem] text-text-muted">{liveDetail.room.memberCount.toLocaleString("en-US")} members · <span className="text-success">{liveDetail.room.onlineCount.toLocaleString("en-US")} online</span></p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => void toggleFollowing()}
            className={`inline-flex min-h-9 items-center rounded-[0.625rem] border px-2.5 text-[0.625rem] font-semibold transition-colors ${liveDetail.room.following ? "border-primary/25 bg-primary/10 text-secondary" : "border-border bg-white/[0.02] text-text-secondary hover:bg-white/[0.04]"}`}
          >
            {liveDetail.room.following ? "Following" : "Follow"}
          </button>
          <button
            type="button"
            onClick={() => void refreshRoom()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-[0.625rem] border border-border bg-white/[0.02] px-2.5 font-mono text-[0.625rem] font-semibold text-success transition-colors hover:bg-white/[0.04]"
            aria-label="Refresh live room"
          >
            <span className="size-1.5 rounded-full bg-success shadow-[0_0_10px_rgba(86,200,139,0.55)]" />
            {refreshing ? "Syncing…" : "Live · 5s"}
          </button>
        </div>
      </header>

      <div className="grid min-w-0 gap-3 p-3.5 sm:p-4">
        {liveDetail.pinnedAnnouncement ? <PinnedAnnouncement message={liveDetail.pinnedAnnouncement} /> : null}
        <div className="grid min-w-0 gap-2.5" aria-label="Message stream">
          {liveDetail.messages.filter((item) => item.id !== liveDetail.pinnedAnnouncement?.id).map((item) => {
            const replied = item.replyToId ? messagesById.get(item.replyToId) : undefined;
            return <ChatMessage key={item.id} message={item} replyLabel={replied?.authorLabel} onReply={setReplyTo} onReport={report} />;
          })}
        </div>
        <ChatComposer
          symbol={liveDetail.room.symbol}
          connected={wallet.connected}
          isCreator={isCreator}
          value={message}
          replyTo={replyTo}
          announcementMode={announcementMode}
          status={status}
          onConnect={() => void connectWallet()}
          onShare={() => void sharePosition()}
          onChange={setMessage}
          onCancelReply={() => setReplyTo(null)}
          onToggleAnnouncement={() => setAnnouncementMode((current) => !current)}
          onSend={send}
        />
      </div>
    </section>
  );
}
