"use client";
import type { AdminSection } from "../types";

export const adminSections: readonly { id: AdminSection; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "launches", label: "Launch requests" },
  { id: "tokens", label: "Token management" },
  { id: "users", label: "Users & creators" },
  { id: "finance", label: "Finance & treasury" },
  { id: "rewards", label: "Points & airdrop" },
  { id: "moderation", label: "Community moderation" },
  { id: "transactions", label: "Transactions" },
  { id: "security", label: "Security & risk" },
  { id: "health", label: "System health" },
  { id: "team", label: "Team & permissions" },
  { id: "audit", label: "Audit logs" },
];

export function AdminNavigation({ active, onChange }: { active: AdminSection; onChange: (section: AdminSection) => void }) {
  return (
    <nav className="rp-panel grid min-w-0 grid-cols-2 gap-1.5 p-2 sm:grid-cols-3 lg:grid-cols-4 xl:sticky xl:top-[5.25rem] xl:grid-cols-1" aria-label="Admin sections">
      {adminSections.map((item) => {
        const selected = active === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(item.id)}
            className={`min-h-10 min-w-0 rounded-[0.5rem] border px-2.5 text-left text-[0.625rem] font-semibold transition-colors ${selected ? "border-primary/20 bg-primary/10 text-secondary" : "border-transparent text-text-muted hover:bg-white/[0.035] hover:text-text-primary"}`}
          >
            <span className="block truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
