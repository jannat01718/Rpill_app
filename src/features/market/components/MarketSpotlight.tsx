import Link from "next/link";
import { supportedNetworks } from "@/config/networks";
import { AddressText } from "@/components/ui";
import { formatMarketChange, formatMarketNumber, formatMarketUsd } from "../format";
import type { MarketToken } from "../types";
import { MarketSparkline } from "./MarketSparkline";

export function MarketSpotlight({ token }: { token: MarketToken }) {
  const network = supportedNetworks.find((item) => item.id === token.networkId);
  const positive = token.change24h >= 0;

  return (
    <section
      className="min-w-0 overflow-hidden rounded-[1.05rem] border border-border bg-[radial-gradient(circle_at_78%_8%,rgba(236,69,79,0.07),transparent_28%),linear-gradient(180deg,var(--rp-color-surface),var(--rp-color-background-raised))] shadow-[0_14px_36px_rgba(0,0,0,0.24)]"
      data-testid="market-spotlight"
      aria-labelledby="market-spotlight-title"
    >
      <div className="flex min-w-0 items-start justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <h2 id="market-spotlight-title" className="text-[0.96rem] font-semibold tracking-[-0.025em] text-text-primary sm:text-[1rem]">
            Market spotlight
          </h2>
          <p className="mt-1 text-[0.6875rem] text-text-muted">Highest verified momentum</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 font-mono text-[0.625rem] font-semibold text-success">
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
          Trending now
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="grid size-[3.35rem] shrink-0 place-items-center rounded-[0.9rem] border border-primary/25 bg-[radial-gradient(circle_at_center,rgba(236,69,79,0.16),transparent_64%),var(--rp-color-background-raised)] text-[1.28rem] font-bold text-text-primary shadow-[0_0_18px_rgba(236,69,79,0.08)]">
            {token.avatar}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[1rem] font-semibold tracking-[-0.035em] text-text-primary sm:text-[1.12rem]">{token.name}</h3>
            <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[0.625rem] text-text-muted"><span>${token.symbol}</span><span aria-hidden="true">·</span><span>{network?.name ?? token.networkId}</span><span aria-hidden="true">·</span><AddressText value={token.creator} /></div>
          </div>
          <div className="shrink-0 text-right">
            <strong className={`font-mono text-[0.95rem] font-semibold sm:text-[1rem] ${positive ? "text-success" : "text-danger"}`}>
              {formatMarketChange(token.change24h)}
            </strong>
            <p className="mt-1.5 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-text-muted">24h change</p>
          </div>
        </div>

        <div className="mt-4 h-[8rem] overflow-hidden rounded-[0.9rem] bg-[linear-gradient(180deg,rgba(236,69,79,0.035),rgba(236,69,79,0.008))] px-1 py-2 sm:h-[9rem]">
          <MarketSparkline />
        </div>

        <dl className="mt-4 grid min-w-0 grid-cols-3 overflow-hidden rounded-[0.9rem] border border-border bg-background-raised">
          <div className="min-w-0 px-3 py-3 sm:px-4">
            <dt className="truncate font-mono text-[0.625rem] uppercase tracking-[0.1em] text-text-muted">Market cap</dt>
            <dd className="mt-2 truncate text-[0.75rem] font-semibold tabular-nums text-text-primary sm:text-[0.8125rem]">{formatMarketUsd(token.marketCapUsd)}</dd>
          </div>
          <div className="min-w-0 border-x border-border px-3 py-3 sm:px-4">
            <dt className="truncate font-mono text-[0.625rem] uppercase tracking-[0.1em] text-text-muted">24h volume</dt>
            <dd className="mt-2 truncate text-[0.75rem] font-semibold tabular-nums text-text-primary sm:text-[0.8125rem]">{formatMarketUsd(token.volume24hUsd)}</dd>
          </div>
          <div className="min-w-0 px-3 py-3 sm:px-4">
            <dt className="truncate font-mono text-[0.625rem] uppercase tracking-[0.1em] text-text-muted">Holders</dt>
            <dd className="mt-2 truncate text-[0.75rem] font-semibold tabular-nums text-text-primary sm:text-[0.8125rem]">{formatMarketNumber(token.holders)}</dd>
          </div>
        </dl>

        <div className="mt-4 min-w-0">
          <div className="mb-2.5 flex items-center justify-between gap-3 font-mono text-[0.625rem]">
            <span className="text-text-muted">Bonding curve</span>
            <strong className="shrink-0 tabular-nums text-text-secondary">{token.curveProgress}%</strong>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-raised shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]" role="progressbar" aria-label={`${token.name} bonding curve progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={token.curveProgress}>
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary-strong to-secondary shadow-[0_0_12px_rgba(236,69,79,0.14)]"
              style={{ width: `${Math.min(Math.max(token.curveProgress, 0), 100)}%` }}
            />
          </div>
        </div>

        <Link
          href={`/token/${encodeURIComponent(token.symbol)}`}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-[0.85rem] border border-border bg-[linear-gradient(180deg,var(--rp-color-surface-raised),var(--rp-color-surface))] px-4 text-[0.75rem] font-semibold text-text-primary transition-colors hover:border-border-strong hover:bg-surface-hover"
        >
          Open {token.name}
          <span aria-hidden="true" className="text-[1rem] text-text-secondary">→</span>
        </Link>
      </div>
    </section>
  );
}
