"use client";

import { Button, Card } from "@/components/ui";
import { getRpillChainByNetworkId, type RpillNetworkId } from "@/config/chains";
import { useRpillWallet } from "../hooks/useRpillWallet";

export function NetworkMismatchBanner({ targetNetworkId }: { targetNetworkId: RpillNetworkId }) {
  const wallet = useRpillWallet();
  if (!wallet.connected || !wallet.isNetworkMismatch(targetNetworkId)) return null;
  const target = getRpillChainByNetworkId(targetNetworkId);

  return (
    <Card className="border-warning/30 bg-warning/5 p-3" role="status" data-testid="network-mismatch-banner">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary">Network switch required</p>
          <p className="mt-1 text-xs leading-5 text-text-secondary">This action targets {target.name}, but your wallet is currently on {wallet.networkName}.</p>
        </div>
        <Button size="compact" onClick={() => void wallet.switchNetwork(targetNetworkId)}>Switch to {target.name}</Button>
      </div>
    </Card>
  );
}
