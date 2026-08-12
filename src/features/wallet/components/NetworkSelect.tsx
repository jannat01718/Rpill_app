"use client";

import { supportedNetworks } from "@/config/networks";
import type { RpillNetworkId } from "@/config/chains";
import { useRpillWallet } from "../hooks/useRpillWallet";

export function NetworkSelect({ className = "" }: { className?: string }) {
  const wallet = useRpillWallet();
  const value = wallet.networkId ?? "unsupported";

  async function onChange(value: string) {
    if (value === "unsupported") return;
    await wallet.switchNetwork(value as RpillNetworkId);
  }

  return (
    <label className={className}>
      <span className="sr-only">Wallet network</span>
      <select
        aria-label="Wallet network"
        value={value}
        disabled={!wallet.connected || wallet.connecting || wallet.switchingNetwork}
        onChange={(event) => void onChange(event.target.value)}
        className="min-h-11 w-full max-w-56 rounded-control border border-border bg-white/[0.028] px-3 text-[0.6875rem] font-medium text-text-secondary outline-none transition-colors hover:border-border-strong focus:border-primary/60 focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {!wallet.connected ? <option value="unsupported">Connect wallet</option> : null}
        {wallet.connected && !wallet.supportedChain ? <option value="unsupported">Unsupported network</option> : null}
        {supportedNetworks.map((network) => <option key={network.id} value={network.id}>{network.name}</option>)}
      </select>
    </label>
  );
}
