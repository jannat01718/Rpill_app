import { formatAccountUsd } from "../format";
import type { AccountPortfolioStats } from "../types";

const statCards = [
  { key: "portfolio", label: "Portfolio value", helper: "Tracked total" },
  { key: "assets", label: "Assets", helper: "Held positions" },
  { key: "created", label: "Created tokens", helper: "Launch history" },
] as const;

export function ProfileStats({ stats }: { stats: AccountPortfolioStats }) {
  const values = {
    portfolio: formatAccountUsd(stats.portfolioValueUsd),
    assets: String(stats.assetCount),
    created: String(stats.createdTokenCount),
  } as const;

  return (
    <section className="grid min-w-0 gap-3 sm:grid-cols-3" data-testid="profile-stats">
      {statCards.map((stat) => (
        <article key={stat.key} className="min-w-0 rounded-[1rem] border border-border bg-[linear-gradient(180deg,var(--rp-color-surface),var(--rp-color-background-raised))] p-4 shadow-[0_10px_24px_rgba(0,0,0,0.16)]">
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-text-muted">{stat.label}</p>
          <p className="mt-2 truncate text-[1.45rem] font-semibold tracking-[-0.045em] text-text-primary">{values[stat.key]}</p>
          <p className="mt-1 text-[0.6875rem] text-text-secondary">{stat.helper}</p>
        </article>
      ))}
    </section>
  );
}
