"use client";

import { Card } from "@/components/ui";
import { supportedNetworks } from "@/config/networks";
import { getCreationFeeUsd, type ValidationErrors } from "@/domain/launchValidation";
import { tradingEconomics } from "@/config/economics";
import type { LaunchAllocation } from "@/domain/launchAllocation";
import type { LaunchConfiguration, LaunchConfirmations, LaunchDetails, LaunchWalletSnapshot } from "../types";
import { formatLaunchEth, formatLaunchNumber, formatLaunchPercent } from "../format";

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 border-b border-border py-2.5 last:border-b-0">
      <span className="min-w-0 text-xs text-text-secondary">{label}</span>
      <strong className="min-w-0 break-words text-right text-xs text-text-primary">{value}</strong>
    </div>
  );
}

export function LaunchReviewStep({
  details,
  configuration,
  allocation,
  confirmations,
  wallet,
  errors,
  onConfirmationsChange,
}: {
  details: LaunchDetails;
  configuration: LaunchConfiguration;
  allocation: LaunchAllocation;
  confirmations: LaunchConfirmations;
  wallet: LaunchWalletSnapshot;
  errors: ValidationErrors<"confirmations" | "wallet" | "balance">;
  onConfirmationsChange: (next: LaunchConfirmations) => void;
}) {
  const network = supportedNetworks.find((item) => item.id === details.networkId);
  const totalTradingFee = tradingEconomics.platformFeePercent + (configuration.mode === "creator" ? configuration.creatorFeePercent : 0);

  return (
    <div className="grid min-w-0 gap-5">
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <Card className="min-w-0 p-4">
          <p className="text-sm font-semibold text-text-primary">Token details</p>
          <div className="mt-3">
            <SummaryRow label="Token" value={`${details.name} (${details.ticker})`} />
            <SummaryRow label="Network" value={network?.name ?? details.networkId} />
            <SummaryRow label="Raise asset" value="ETH" />
            <SummaryRow label="Supply" value={formatLaunchNumber(allocation.totalSupply, 0)} />
          </div>
        </Card>

        <Card className="min-w-0 p-4">
          <p className="text-sm font-semibold text-text-primary">Launch economics</p>
          <div className="mt-3">
            <SummaryRow label="Launch mode" value={configuration.mode === "fair" ? "Fair Launch" : "Creator Launch"} />
            <SummaryRow label="Creation fee" value={`$${getCreationFeeUsd(configuration.mode)} + gas`} />
            <SummaryRow label="Public curve" value={formatLaunchPercent(allocation.curveAllocationPercent)} />
            <SummaryRow label="DEX liquidity" value={formatLaunchPercent(allocation.dexLiquidityAllocationPercent)} />
            <SummaryRow label="Creator allocation" value={formatLaunchPercent(allocation.creatorAllocationPercent)} />
            <SummaryRow label="Total trading fee" value={formatLaunchPercent(totalTradingFee, 2)} />
          </div>
        </Card>
      </div>

      {configuration.mode === "creator" && allocation.creatorAllocationTokens > 0 ? (
        <Card className="min-w-0 p-4">
          <p className="text-sm font-semibold text-text-primary">Creator allocation & vesting</p>
          <div className="mt-3 grid min-w-0 gap-3 sm:grid-cols-3">
            <div><p className="text-xs text-text-muted">Total allocation</p><p className="mt-1 break-words text-sm font-semibold text-text-primary">{formatLaunchNumber(allocation.creatorAllocationTokens, 0)} tokens</p></div>
            <div><p className="text-xs text-text-muted">Launch unlock · 20%</p><p className="mt-1 break-words text-sm font-semibold text-text-primary">{formatLaunchNumber(allocation.creatorImmediateTokens, 0)} tokens</p></div>
            <div><p className="text-xs text-text-muted">Linear vest · 60 days</p><p className="mt-1 break-words text-sm font-semibold text-text-primary">{formatLaunchNumber(allocation.creatorVestedTokens, 0)} tokens</p></div>
          </div>
        </Card>
      ) : null}

      <Card className="min-w-0 p-4">
        <p className="text-sm font-semibold text-text-primary">Wallet requirement</p>
        <div className="mt-3 grid min-w-0 gap-3 sm:grid-cols-2">
          <div><p className="text-xs text-text-muted">Initial purchase</p><p className="mt-1 text-sm font-semibold text-text-primary">{formatLaunchEth(configuration.initialPurchaseEth)}</p></div>
          <div><p className="text-xs text-text-muted">Connected balance</p><p className="mt-1 text-sm font-semibold text-text-primary">{formatLaunchEth(wallet.ethBalance)}</p></div>
        </div>
        <p className="mt-3 text-xs text-text-muted">The verified factory supplies the creation fee and the connected wallet estimates gas at transaction submission. This UI does not invent an ETH/USD conversion or fixed gas estimate.</p>
      </Card>

      <Card className="min-w-0 p-4">
        <p className="text-sm font-semibold text-text-primary">Immutable launch confirmations</p>
        <div className="mt-3 grid min-w-0 gap-3">
          <label className="flex min-w-0 cursor-pointer items-start gap-3">
            <input type="checkbox" checked={confirmations.supplyImmutable} onChange={(event) => onConfirmationsChange({ ...confirmations, supplyImmutable: event.target.checked })} className="mt-0.5 size-5 shrink-0 accent-primary" />
            <span className="min-w-0 text-sm text-text-secondary">I understand the fixed 1,000,000,000 token supply cannot be increased.</span>
          </label>
          <label className="flex min-w-0 cursor-pointer items-start gap-3">
            <input type="checkbox" checked={confirmations.launchImmutable} onChange={(event) => onConfirmationsChange({ ...confirmations, launchImmutable: event.target.checked })} className="mt-0.5 size-5 shrink-0 accent-primary" />
            <span className="min-w-0 text-sm text-text-secondary">I understand the launch configuration becomes immutable after deployment.</span>
          </label>
        </div>
        {errors.confirmations ? <p className="mt-2 text-xs text-danger" role="alert">{errors.confirmations}</p> : null}
      </Card>

      {!wallet.connected ? (
        <Card className="min-w-0 border-warning/40 bg-warning/5 p-4">
          <p className="text-sm font-semibold text-text-primary">Wallet required</p>
          <p className="mt-1 text-xs text-text-secondary">Connect an injected EVM wallet before reviewing the launch. Wallet address, active chain and native ETH balance are read from the connected provider.</p>
          {errors.wallet ? <p className="mt-2 text-xs text-danger" role="alert">{errors.wallet}</p> : null}
        </Card>
      ) : errors.balance ? (
        <Card className="min-w-0 border-danger/40 bg-danger/5 p-4"><p className="text-xs text-danger" role="alert">{errors.balance}</p></Card>
      ) : null}
    </div>
  );
}
