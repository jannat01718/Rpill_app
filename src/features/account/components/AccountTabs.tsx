"use client";

import { useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import type { AccountSnapshot } from "../types";
import { AccountActivity } from "./AccountActivity";
import { CreatedTokens } from "./CreatedTokens";
import { PositionsDesktopTable } from "./PositionsDesktopTable";
import { PositionsMobileCards } from "./PositionsMobileCards";
import { VestingSchedules } from "./VestingSchedules";

const accountTabs = [
  { id: "positions", label: "Positions" },
  { id: "activity", label: "Activity" },
  { id: "created", label: "Created tokens" },
  { id: "vesting", label: "Vesting" },
] as const;

type AccountTabId = (typeof accountTabs)[number]["id"];

export function AccountTabs({ snapshot }: { snapshot: AccountSnapshot }) {
  const [active, setActive] = useState<AccountTabId>("positions");

  function handleTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const currentIndex = accountTabs.findIndex((tab) => tab.id === active);
    let nextIndex = currentIndex;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = accountTabs.length - 1;
    else if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % accountTabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + accountTabs.length) % accountTabs.length;
    event.preventDefault();
    const next = accountTabs[nextIndex];
    if (!next) return;
    setActive(next.id);
    requestAnimationFrame(() => document.getElementById(`account-tab-${next.id}`)?.focus());
  }

  return (
    <section className="min-w-0" data-testid="account-tabs">
      <div role="tablist" aria-label="Account sections" onKeyDown={handleTabKeyDown} className="grid min-w-0 grid-cols-4 gap-1 rounded-control border border-border bg-[#0c0d0f] p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]">
        {accountTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            aria-controls={`account-panel-${tab.id}`}
            id={`account-tab-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            onClick={() => setActive(tab.id)}
            className={cn(
              "min-h-10 min-w-0 rounded-[0.4375rem] border border-transparent px-1 py-1 text-[0.625rem] font-semibold leading-tight text-text-muted transition-colors sm:px-2 sm:text-[0.6875rem]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              active === tab.id && "border-primary/20 bg-primary/10 text-secondary",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`account-panel-${active}`} aria-labelledby={`account-tab-${active}`} className="mt-4 min-w-0 outline-none" tabIndex={0}>
        {active === "positions" ? <><PositionsMobileCards positions={snapshot.positions} /><PositionsDesktopTable positions={snapshot.positions} /></> : null}
        {active === "activity" ? <AccountActivity activity={snapshot.activity} /> : null}
        {active === "created" ? <CreatedTokens records={snapshot.createdTokens} /> : null}
        {active === "vesting" ? <VestingSchedules records={snapshot.vesting} snapshotAtIso={snapshot.snapshotAtIso} /> : null}
      </div>
    </section>
  );
}
