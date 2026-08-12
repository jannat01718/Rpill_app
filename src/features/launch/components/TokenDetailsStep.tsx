"use client";

import { Input, Select, Textarea } from "@/components/ui";
import { supportedNetworks } from "@/config/networks";
import { normalizeTicker, type ValidationErrors, type LaunchDetailsInput } from "@/domain/launchValidation";
import type { LaunchDetails } from "../types";
import { ArtworkUploader } from "./ArtworkUploader";

function EthereumMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 52" className="h-8 w-5" fill="none">
      <path d="M16 0 0 26l16 9 16-9L16 0Z" fill="#6f7077" />
      <path d="M16 0v35l16-9L16 0Z" fill="#3b3c42" />
      <path d="M16 38 0 29l16 23 16-23-16 9Z" fill="#8b8c92" />
      <path d="M16 38v14l16-23-16 9Z" fill="#57585e" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function TokenDetailsStep({
  value,
  errors,
  onChange,
}: {
  value: LaunchDetails;
  errors: ValidationErrors<keyof LaunchDetailsInput>;
  onChange: (next: LaunchDetails) => void;
}) {
  function patch<K extends keyof LaunchDetails>(key: K, nextValue: LaunchDetails[K]) {
    onChange({ ...value, [key]: nextValue });
  }

  return (
    <div className="grid min-w-0 gap-5">
      <ArtworkUploader value={value.artwork} error={errors.artwork} onChange={(artwork) => patch("artwork", artwork)} />

      <Input
        label="Token name"
        value={value.name}
        maxLength={32}
        placeholder="Alpha Coin"
        error={errors.name}
        hint="2–32 characters"
        onChange={(event) => patch("name", event.target.value)}
      />

      <Input
        label="Ticker"
        value={value.ticker}
        maxLength={8}
        placeholder="ALPHA"
        error={errors.ticker}
        onChange={(event) => patch("ticker", normalizeTicker(event.target.value))}
        hint="2–8 letters or numbers"
      />

      <Textarea
        label="Description"
        value={value.description}
        maxLength={500}
        placeholder="Explain the token, community and launch purpose..."
        error={errors.description}
        hint={`${value.description.length}/500`}
        onChange={(event) => patch("description", event.target.value)}
      />

      <Select label="Network" value={value.networkId} error={errors.networkId} onChange={(event) => patch("networkId", event.target.value as LaunchDetails["networkId"])}>
        {supportedNetworks.map((network) => <option key={network.id} value={network.id}>{network.name}</option>)}
      </Select>

      <div className="min-w-0">
        <div className="mb-1.5 flex items-center justify-between gap-3 text-[0.6875rem] font-semibold text-text-secondary">
          <span>Raise asset</span>
          <span className="font-normal text-text-muted">Fixed</span>
        </div>
        <div className="flex min-h-[6.25rem] items-center gap-4 rounded-[1rem] border border-primary/20 bg-primary/[0.055] px-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.025)]">
          <span className="grid size-12 shrink-0 place-items-center rounded-[0.875rem] bg-white text-[#303238]">
            <EthereumMark />
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block text-[1.125rem] font-semibold text-text-primary">ETH</strong>
            <span className="mt-1 block text-[0.625rem] text-text-muted">Curve reserve · migrates as WETH</span>
          </span>
          <span className="shrink-0 text-text-primary"><LockIcon /></span>
        </div>
      </div>

      <Input label="Website" type="url" value={value.website} placeholder="https://example.com" error={errors.website} hint="Optional" onChange={(event) => patch("website", event.target.value)} />
      <Input label="X link" type="url" value={value.xUrl} placeholder="https://x.com/project" error={errors.xUrl} hint="Optional" onChange={(event) => patch("xUrl", event.target.value)} />
      <Input label="Telegram" type="url" value={value.telegramUrl} placeholder="https://t.me/project" error={errors.telegramUrl} hint="Optional" onChange={(event) => patch("telegramUrl", event.target.value)} />
    </div>
  );
}
