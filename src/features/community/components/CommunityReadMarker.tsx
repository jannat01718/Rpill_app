"use client";

import { useEffect } from "react";
import { ensureBackendWalletSession } from "@/features/execution";
import { useRpillWallet } from "@/features/wallet";
import { useProductionDataAdapters } from "@/lib/runtime/dataMode";
import { communityAdapter } from "../adapters/CommunityAdapter";

export function CommunityReadMarker({ symbol }: { symbol: string }) {
  const wallet = useRpillWallet();
  const production = useProductionDataAdapters();

  useEffect(() => {
    if (!wallet.connected) return;
    let cancelled = false;

    async function markReadAndPresence() {
      try {
        if (production) {
          if (!wallet.address || !wallet.chainId) return;
          const provider = await wallet.getProvider();
          await ensureBackendWalletSession(provider, wallet.address, wallet.chainId);
        }
        if (!cancelled) await communityAdapter.markRoomRead(symbol);
      } catch {
        // Presence/read markers are non-blocking; room content remains readable.
      }
    }

    void markReadAndPresence();
    const heartbeat = window.setInterval(() => {
      if (document.visibilityState === "visible") void markReadAndPresence();
    }, 60_000);

    return () => {
      cancelled = true;
      window.clearInterval(heartbeat);
    };
  }, [production, symbol, wallet.address, wallet.chainId, wallet.connected, wallet.getProvider]);

  return null;
}
