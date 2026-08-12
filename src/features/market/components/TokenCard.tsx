import Link from "next/link";
import { AddressCopy } from "@/components/ui";
import { supportedNetworks } from "@/config/networks";
import { formatMarketChange, formatMarketUsd } from "../format";
import type { MarketToken } from "../types";

function TagGlyph({ kind }: { kind: "primary" | "secondary" | "status" }) {
  if (kind === "primary") {
    return (
      <svg viewBox="0 0 20 20" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="10" cy="10" r="6.5" />
        <path d="M10 5.8v8.4M5.8 10h8.4" />
      </svg>
    );
  }
  if (kind === "secondary") {
    return (
      <svg viewBox="0 0 20 20" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="m10 3.5 5.5 3.2v6.6L10 16.5l-5.5-3.2V6.7Z" />
        <path d="m4.8 6.9 5.2 3 5.2-3M10 9.9v6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M4 7h10.5M12 4l3 3-3 3M16 13H5.5M8 10l-3 3 3 3" />
    </svg>
  );
}

function CreatorGlyph() {
  return (
    <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">
      <circle cx="10" cy="6.4" r="3" />
      <path d="M4.5 16c.6-3.1 2.3-4.7 5.5-4.7s4.9 1.6 5.5 4.7" />
    </svg>
  );
}

function MarketCapGlyph() {
  return (
    <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">
      <path d="M10 3v7h7" />
      <path d="M16.2 13.2A7 7 0 1 1 10 3" />
    </svg>
  );
}

export function TokenCard({ token }: { token: MarketToken }) {
  const network = supportedNetworks.find((item) => item.id === token.networkId);
  const positive = token.change24h >= 0;
  const visibleTags = token.tags.slice(0, 2);
  const curveProgress = Math.min(Math.max(token.curveProgress, 0), 100);

  return (
    <article
      className="group relative min-w-0 overflow-hidden rounded-[1.05rem] border border-border bg-[radial-gradient(circle_at_11%_2%,rgba(236,69,79,0.055),transparent_30%),radial-gradient(circle_at_88%_10%,rgba(255,255,255,0.025),transparent_24%),linear-gradient(180deg,var(--rp-color-surface),var(--rp-color-background-raised))] p-3 shadow-[0_10px_26px_rgba(0,0,0,0.19)] transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_14px_30px_rgba(0,0,0,0.24)] sm:p-3.5"
      data-testid="token-card"
      data-token-symbol={token.symbol}
    >
      <Link
        href={`/token/${encodeURIComponent(token.symbol)}`}
        className="absolute inset-0 z-10 rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/45"
        aria-label={`Open ${token.name} token`}
      >
        <span className="sr-only">Open {token.name}</span>
      </Link>

      <div className="relative z-0 grid min-w-0 grid-cols-[4.8rem_minmax(0,1fr)] gap-3 sm:grid-cols-[5.15rem_minmax(0,1fr)] sm:gap-3.5">
        <div className="relative self-start">
          <div className="grid aspect-square w-full place-items-center overflow-hidden rounded-[0.9rem] border border-primary/25 bg-[radial-gradient(circle_at_50%_42%,rgba(236,69,79,0.15),transparent_47%),linear-gradient(145deg,#111317,#090a0c)] shadow-[inset_0_1px_0_rgba(255,255,255,0.035),0_7px_16px_rgba(0,0,0,0.2)]">
            <div className="absolute inset-0 opacity-[0.1] [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:10px_10px]" aria-hidden="true" />
            <span className="relative text-[1.8rem] font-bold tracking-[-0.06em] text-text-primary sm:text-[2rem]">
              {token.avatar}
            </span>
          </div>
          <span className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-full border border-primary/30 bg-[#111215] font-mono text-[0.625rem] font-bold text-secondary shadow-[0_4px_10px_rgba(0,0,0,0.32)]">
            {network?.name?.slice(0, 1) ?? "N"}
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex min-w-0 items-start gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-[0.98rem] font-semibold tracking-[-0.035em] text-text-primary sm:text-[1.04rem]">
                {token.name}
              </h3>
              <p className="mt-0.5 truncate font-mono text-[0.625rem] text-text-muted">${token.symbol}</p>
            </div>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[0.625rem] font-semibold ${
                positive
                  ? "border-success/20 bg-success/10 text-success"
                  : "border-danger/20 bg-danger/10 text-danger"
              }`}
            >
              {formatMarketChange(token.change24h)}
              <span className="text-[0.5rem]" aria-hidden="true">{positive ? "▲" : "▼"}</span>
            </span>
          </div>

          <div className="mt-1.5 flex min-w-0 flex-wrap gap-1">
            {visibleTags.map((tag, index) => (
              <span
                key={tag}
                className={`inline-flex min-h-5 items-center gap-1 rounded-full border px-1.5 font-mono text-[0.625rem] ${
                  index === 0
                    ? "border-primary/25 bg-primary/[0.075] text-secondary"
                    : "border-border bg-background-raised text-text-secondary"
                }`}
              >
                <TagGlyph kind={index === 0 ? "primary" : "secondary"} />
                {tag}
              </span>
            ))}
            <span className="inline-flex min-h-5 items-center gap-1 rounded-full border border-border bg-background-raised px-1.5 font-mono text-[0.625rem] text-text-secondary">
              <TagGlyph kind="status" />
              {token.status}
            </span>
          </div>

          <div className="mt-1.5 grid gap-1.5 border-t border-border/70 pt-1.5">
            <div className="flex min-w-0 items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5 text-[0.625rem] text-text-muted">
                <span className="shrink-0 text-secondary/80"><CreatorGlyph /></span>
                <span className="truncate">Created by</span>
              </div>
              <div className="relative z-20 min-w-0 shrink-0">
                <AddressCopy
                  value={token.creator}
                  className="min-h-6 max-w-[8rem] bg-background-raised px-1.5 text-[0.625rem] sm:max-w-[9rem]"
                />
              </div>
            </div>

            <div className="flex min-w-0 items-center justify-between gap-3 border-t border-border/55 pt-1.5">
              <div className="flex min-w-0 items-center gap-1.5 text-[0.625rem] text-text-muted">
                <span className="shrink-0 text-secondary/80"><MarketCapGlyph /></span>
                <span>Market cap</span>
              </div>
              <strong className="shrink-0 text-[0.78rem] font-semibold tabular-nums text-text-primary sm:text-[0.84rem]">
                {formatMarketUsd(token.marketCapUsd)}
              </strong>
            </div>
          </div>

          <div className="mt-1.5 min-w-0 border-t border-border/55 pt-1.5">
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-surface-raised shadow-[inset_0_1px_2px_rgba(0,0,0,0.42)]"
              role="progressbar"
              aria-label={`${token.name} bonding curve progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={curveProgress}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary-strong via-primary to-secondary shadow-[0_0_8px_rgba(236,69,79,0.14)]"
                style={{ width: `${curveProgress}%` }}
              />
            </div>
            <div className="mt-1 text-right font-mono text-[0.625rem] font-semibold text-secondary">
              {curveProgress}% <span className="font-normal text-text-muted">curve</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
