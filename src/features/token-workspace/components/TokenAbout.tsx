import { AddressCopy, Card } from "@/components/ui";
import { supportedNetworks } from "@/config/networks";
import { formatMarketUsd } from "@/features/market/format";
import { formatTokenEth, formatTokenNumber } from "../format";
import type { TokenWorkspaceData } from "../types";
import type { ReactNode } from "react";

function InfoRow({ label, value, mono = false, inline = false }: { label: string; value: ReactNode; mono?: boolean; inline?: boolean }) {
  return (
    <div className={inline ? "grid min-w-0 grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] items-center gap-2 py-2.5" : "grid min-w-0 items-center gap-1 py-2.5 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:gap-4"}>
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className={`min-w-0 break-words text-sm text-text-secondary ${inline ? "text-right" : "sm:text-right"} ${mono ? "font-mono" : ""}`}>{value}</dd>
    </div>
  );
}

export function TokenAbout({ token }: { token: TokenWorkspaceData }) {
  const network = supportedNetworks.find((item) => item.id === token.market.networkId);

  return (
    <Card className="p-3 sm:p-4" data-testid="token-about">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-text-primary">About</h3>
        <p className="mt-1.5 max-w-4xl break-words text-xs leading-5 text-text-secondary">{token.description}</p>
      </div>

      <dl className="mt-3 divide-y divide-border rounded-control border border-border bg-background-raised px-3">
        <InfoRow label="Launch mode" value={token.launchMode} />
        <InfoRow label="Network" value={network?.name ?? token.market.networkId} />
        <InfoRow label="Status" value={token.market.status} />
        <InfoRow label="Total supply" value={formatTokenNumber(token.totalSupply)} />
        <InfoRow label="Bonding-curve allocation" value={`${token.bondingCurveAllocationPercent}%`} />
        <InfoRow label="DEX liquidity allocation" value={`${token.dexLiquidityAllocationPercent}%`} />
        <InfoRow label="Graduation target" value={formatTokenEth(token.graduationTargetEth)} />
        <InfoRow label="Snapshot FDV" value={formatMarketUsd(token.snapshotFdvUsd)} />
        <InfoRow label="DEX pair" value={token.dexPair ?? "Not supplied by the production adapter"} />
        <InfoRow inline label="Token contract" value={<AddressCopy value={token.contractAddress} className="ml-auto" />} />
        <InfoRow inline label="Creator wallet" value={token.creatorAddress ? <AddressCopy value={token.creatorAddress} className="ml-auto" /> : "Unavailable"} />
        <InfoRow label="Creator vesting" value={token.creatorVestingSummary ?? "Not applicable / not supplied"} />
        <InfoRow label="Website" value={token.links.website ?? "Not supplied"} />
        <InfoRow label="X" value={token.links.x ?? "Not supplied"} />
        <InfoRow label="Telegram" value={token.links.telegram ?? "Not supplied"} />
      </dl>

      <div className="mt-3 rounded-control border border-warning/30 bg-warning/10 p-3">
        <p className="text-xs font-semibold text-warning">Verification disclosure</p>
        <p className="mt-1 text-xs leading-5 text-text-secondary">{token.verificationDisclosure}</p>
      </div>
    </Card>
  );
}
