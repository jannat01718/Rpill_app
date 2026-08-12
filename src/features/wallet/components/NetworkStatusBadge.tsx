"use client";

import { Badge } from "@/components/ui";
import { useRpillWallet } from "../hooks/useRpillWallet";

export function NetworkStatusBadge() {
  const wallet = useRpillWallet();
  if (!wallet.connected) return <Badge tone="neutral">Wallet disconnected</Badge>;
  return wallet.supportedChain
    ? <Badge tone="success">{wallet.networkName}</Badge>
    : <Badge tone="warning">Unsupported network</Badge>;
}
