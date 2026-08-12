"use client";

import Link from "next/link";
import { useState } from "react";
import { AddressCopy, Badge, Button, Card } from "@/components/ui";
import { supportedNetworks } from "@/config/networks";
import type { TokenWorkspaceData } from "../types";

const statusTone = {
  New: "primary",
  Live: "success",
  Graduating: "warning",
  Migrating: "warning",
  DEX: "success",
} as const;

async function writeClipboard(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

export function TokenHeader({ token }: { token: TokenWorkspaceData }) {
  const [watched, setWatched] = useState(false);
  const [feedback, setFeedback] = useState("");
  const network = supportedNetworks.find((item) => item.id === token.market.networkId);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${token.market.name} · Rpill`, url });
        setFeedback("Share sheet opened");
        return;
      }
      await writeClipboard(url);
      setFeedback("Workspace link copied");
    } catch (error) {
      const name = error && typeof error === "object" && "name" in error ? String((error as { name?: unknown }).name) : "";
      setFeedback(name === "AbortError" ? "Share canceled" : "Sharing is unavailable.");
    }
  };

  return (
    <Card className="p-3 sm:p-4" data-testid="token-header">
      <div className="flex min-w-0 flex-col gap-3">
        <Link
          href="/market"
          className="inline-flex min-h-8 w-fit items-center rounded-[0.5rem] px-1.5 font-mono text-[0.625rem] font-semibold text-text-muted transition-colors hover:bg-white/[0.03] hover:text-text-primary"
        >
          ← Back to Market
        </Link>

        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-[0.7rem] border border-primary/20 bg-gradient-to-br from-primary/18 to-black/30 text-base font-bold text-secondary sm:size-12">
              {token.market.avatar}
            </div>
            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h1 className="min-w-0 break-words text-lg font-semibold leading-tight tracking-[-0.04em] text-text-primary sm:text-xl">
                  {token.market.name}
                </h1>
                <Badge tone={statusTone[token.market.status]}>{token.market.status}</Badge>
              </div>
              <p className="mt-1 break-all font-mono text-[0.6875rem] font-semibold text-text-secondary">${token.market.symbol}</p>
              <div className="mt-2 flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[0.625rem] text-text-muted">
                <span>{network?.name ?? token.market.networkId}</span>
                <span aria-hidden="true">•</span>
                {token.creatorAddress ? <AddressCopy value={token.creatorAddress} prefix="Creator" /> : <span>Creator unavailable</span>}
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap gap-1.5 sm:justify-end">
            <Button
              variant={watched ? "primary" : "secondary"}
              size="compact"
              aria-pressed={watched}
              onClick={() => {
                setWatched((value) => !value);
                setFeedback(watched ? "Removed from watchlist" : "Added to watchlist");
              }}
            >
              {watched ? "Watching" : "Watch"}
            </Button>
            <Button variant="secondary" size="compact" onClick={share}>
              Share
            </Button>
          </div>
        </div>

        <div className="grid min-w-0 gap-2 border-t border-border pt-3 sm:grid-cols-2">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <p className="shrink-0 font-mono text-[0.625rem] uppercase tracking-[0.08em] text-text-muted">Contract</p>
            <AddressCopy value={token.contractAddress} />
          </div>
          <div className="flex min-w-0 items-center justify-between gap-2">
            <p className="shrink-0 font-mono text-[0.625rem] uppercase tracking-[0.08em] text-text-muted">Creator wallet</p>
            {token.creatorAddress ? <AddressCopy value={token.creatorAddress} /> : <span className="text-text-muted">Unavailable</span>}
          </div>
        </div>

        {feedback ? <p className="font-mono text-[0.625rem] text-success" aria-live="polite">{feedback}</p> : null}
      </div>
    </Card>
  );
}
