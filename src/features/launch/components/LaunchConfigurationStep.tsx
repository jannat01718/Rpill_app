"use client";

import { Card, Input, Switch } from "@/components/ui";
import { launchEconomics, tokenEconomics, tradingEconomics } from "@/config/economics";
import type { ValidationErrors, LaunchConfigInput } from "@/domain/launchValidation";
import type { LaunchAllocation } from "@/domain/launchAllocation";
import type { LaunchConfiguration } from "../types";
import { formatLaunchEth, formatLaunchPercent } from "../format";
import { LaunchAllocationSummary } from "./LaunchAllocationSummary";

function parseNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function LaunchConfigurationStep({
  value,
  allocation,
  maximumInitialPurchaseEth,
  errors,
  onChange,
}: {
  value: LaunchConfiguration;
  allocation: LaunchAllocation;
  maximumInitialPurchaseEth: number;
  errors: ValidationErrors<keyof LaunchConfigInput>;
  onChange: (next: LaunchConfiguration) => void;
}) {
  function patch<K extends keyof LaunchConfiguration>(key: K, nextValue: LaunchConfiguration[K]) {
    onChange({ ...value, [key]: nextValue });
  }

  const totalTradingFee = tradingEconomics.platformFeePercent + (value.mode === "creator" ? value.creatorFeePercent : 0);

  return (
    <div className="grid min-w-0 gap-5">
      <Card className="min-w-0 p-4">
        <p className="text-sm font-semibold text-text-primary">Fixed token standard</p>
        <div className="mt-3 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div><p className="text-xs text-text-muted">Total supply</p><p className="mt-1 text-sm font-semibold text-text-primary">1,000,000,000</p></div>
          <div><p className="text-xs text-text-muted">Decimals</p><p className="mt-1 text-sm font-semibold text-text-primary">{tokenEconomics.decimals}</p></div>
          <div><p className="text-xs text-text-muted">Raise asset</p><p className="mt-1 text-sm font-semibold text-text-primary">ETH</p></div>
          <div><p className="text-xs text-text-muted">DEX quote</p><p className="mt-1 text-sm font-semibold text-text-primary">WETH</p></div>
        </div>
      </Card>

      {value.mode === "creator" ? (
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <Input
            label="Creator allocation"
            type="number"
            inputMode="decimal"
            min={0}
            max={launchEconomics.maximumCreatorAllocationPercent}
            step="0.1"
            value={value.creatorAllocationPercent}
            suffix="%"
            error={errors.creatorAllocationPercent}
            hint={`0–${launchEconomics.maximumCreatorAllocationPercent}% · reduces public curve inventory only`}
            onChange={(event) => patch("creatorAllocationPercent", parseNumber(event.target.value))}
          />
          <Input
            label="Creator trading fee"
            type="number"
            inputMode="decimal"
            min={0}
            max={tradingEconomics.maxCreatorFeePercent}
            step="0.1"
            value={value.creatorFeePercent}
            suffix="%"
            error={errors.creatorFeePercent}
            hint={`0–${tradingEconomics.maxCreatorFeePercent}% · separate from 1.20% platform fee`}
            onChange={(event) => patch("creatorFeePercent", parseNumber(event.target.value))}
          />
        </div>
      ) : (
        <Card className="min-w-0 border-primary/30 bg-primary/5 p-4">
          <p className="text-sm font-semibold text-text-primary">Fair Launch protections</p>
          <p className="mt-1 text-xs text-text-secondary">Creator allocation and creator trading fee are fixed at 0%.</p>
        </Card>
      )}

      <Input
        label="Initial purchase (after creation)"
        type="number"
        inputMode="decimal"
        min={0}
        step="0.01"
        value={0}
        suffix="ETH"
        error={errors.initialPurchaseEth}
        hint={`Create the token first, then buy from its live curve (current capacity: ${formatLaunchEth(maximumInitialPurchaseEth)}).`}
        disabled
        onChange={() => patch("initialPurchaseEth", 0)}
      />

      {value.mode === "creator" ? (
        <Card className="min-w-0 p-4">
          <Switch
            checked={value.maxWalletProtection}
            onChange={(event) => patch("maxWalletProtection", event.target.checked)}
            label="First-day max-wallet protection"
            description={`${launchEconomics.firstDayMaxWalletPercent}% maximum wallet for the first ${launchEconomics.firstDayMaxWalletHours} hours.`}
          />
        </Card>
      ) : null}

      <LaunchAllocationSummary allocation={allocation} />

      <Card className="min-w-0 p-4">
        <p className="text-sm font-semibold text-text-primary">Transparent fees</p>
        <div className="mt-3 grid min-w-0 gap-2 text-xs">
          <div className="flex min-w-0 justify-between gap-3"><span className="text-text-secondary">Platform trading fee</span><strong className="text-text-primary">{formatLaunchPercent(tradingEconomics.platformFeePercent, 2)}</strong></div>
          <div className="flex min-w-0 justify-between gap-3"><span className="text-text-secondary">Creator trading fee</span><strong className="text-text-primary">{formatLaunchPercent(value.mode === "creator" ? value.creatorFeePercent : 0, 2)}</strong></div>
          <div className="flex min-w-0 justify-between gap-3 border-t border-border pt-2"><span className="font-medium text-text-secondary">Total trading fee</span><strong className="text-primary">{formatLaunchPercent(totalTradingFee, 2)}</strong></div>
        </div>
      </Card>
    </div>
  );
}
