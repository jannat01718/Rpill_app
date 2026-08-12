import type { CommunityFilter } from "../types";

const options: readonly { value: CommunityFilter; label: string }[] = [
  { value: "trending", label: "Trending" },
  { value: "following", label: "Following" },
  { value: "new", label: "New launches" },
  { value: "mine", label: "My tokens" },
] as const;

export function CommunityFilters({ value, onChange }: { value: CommunityFilter; onChange: (next: CommunityFilter) => void }) {
  return (
    <div className="grid min-w-0 grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label="Room filters">
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            className={`min-h-10 min-w-0 rounded-[0.5rem] border px-2 text-[0.625rem] font-semibold transition-colors ${active ? "border-primary/25 bg-primary/10 text-secondary" : "border-border bg-white/[0.018] text-text-muted hover:bg-white/[0.04] hover:text-text-primary"}`}
            onClick={() => onChange(option.value)}
          >
            <span className="block truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
