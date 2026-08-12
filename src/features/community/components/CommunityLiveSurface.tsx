"use client";

import { useEffect, useMemo, useState } from "react";
import { useRpillWallet } from "@/features/wallet";
import { communityAdapter } from "../adapters/CommunityAdapter";
import { buildCommunityStats } from "../communityQuery";
import type { CommunityPulseItem, CommunityRoom } from "../types";
import { CommunityDirectory } from "./CommunityDirectory";
import { CommunityStats } from "./CommunityStats";
import { LivePulse } from "./LivePulse";

export function CommunityLiveSurface({
  initialRooms,
  initialPulse,
  initialVerifiedTrades24h,
}: {
  initialRooms: readonly CommunityRoom[];
  initialPulse: readonly CommunityPulseItem[];
  initialVerifiedTrades24h: number;
}) {
  const wallet = useRpillWallet();
  const [rooms, setRooms] = useState(initialRooms);
  const [pulse, setPulse] = useState(initialPulse);
  const [verifiedTrades24h, setVerifiedTrades24h] = useState(initialVerifiedTrades24h);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const [nextRooms, nextPulse, nextVerifiedTrades] = await Promise.all([
          communityAdapter.listRooms(),
          communityAdapter.listPulse(),
          communityAdapter.getVerifiedTrades24h(),
        ]);
        if (cancelled) return;
        setRooms(nextRooms);
        setPulse(nextPulse);
        setVerifiedTrades24h(nextVerifiedTrades);
      } catch {
        // Keep the last known community snapshot on a transient refresh failure.
      }
    }

    void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 10000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [wallet.address]);

  const walletAwareRooms = useMemo(() => rooms.map((room) => ({
    ...room,
    ownedByCurrentUser: room.ownedByCurrentUser || Boolean(wallet.address && room.creator.toLowerCase() === wallet.address.toLowerCase()),
  })), [rooms, wallet.address]);

  const stats = useMemo(() => buildCommunityStats(walletAwareRooms, verifiedTrades24h), [verifiedTrades24h, walletAwareRooms]);

  return (
    <>
      <CommunityStats stats={stats} />
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_19.5rem] xl:items-start">
        <CommunityDirectory rooms={walletAwareRooms} />
        <LivePulse items={pulse} />
      </div>
    </>
  );
}
