import { launchEconomics } from "@/config/economics";
import type { LaunchMode } from "@/domain/launchAllocation";

function FairLaunchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19c.4-4 2.3-6 5.5-6s5.1 2 5.5 6" />
      <circle cx="17" cy="9" r="2.25" />
      <path d="M15.6 14.1c2.8.4 4.4 2 4.8 4.9" />
    </svg>
  );
}

function CreatorLaunchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m12 3 2.65 5.37 5.93.86-4.29 4.18 1.01 5.9L12 16.52 6.7 19.31l1.01-5.9L3.42 9.23l5.93-.86L12 3Z" />
    </svg>
  );
}

export function LaunchModeSelector({ value, onChange }: { value: LaunchMode; onChange: (mode: LaunchMode) => void }) {
  const modes = [
    {
      id: "fair" as const,
      title: "Fair Launch",
      description: "No creator allocation or creator trading fee is applied.",
      fee: `$${launchEconomics.fairLaunchCreationFeeUsd.toFixed(2)} + gas`,
      icon: <FairLaunchIcon />,
    },
    {
      id: "creator" as const,
      title: "Creator Launch",
      description: "Creator allocation, vesting and creator trading fee controls.",
      fee: `$${launchEconomics.creatorLaunchCreationFeeUsd.toFixed(2)} + gas`,
      icon: <CreatorLaunchIcon />,
    },
  ];

  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">Launch model</legend>
      <div className="grid min-w-0 grid-cols-2 gap-2 rounded-[1rem] border border-white/[0.08] bg-black/20 p-1.5">
        {modes.map((mode) => {
          const checked = value === mode.id;
          return (
            <label key={mode.id} className="min-w-0 cursor-pointer">
              <input className="peer sr-only" type="radio" name="launch-mode" value={mode.id} checked={checked} onChange={() => onChange(mode.id)} />
              <div className="flex min-h-[5.5rem] min-w-0 items-center gap-3 rounded-[0.875rem] border border-transparent px-3 py-3 text-text-muted transition-colors peer-checked:border-primary/30 peer-checked:bg-primary/[0.10] peer-checked:text-text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/35 sm:px-4">
                <span className={`grid size-10 shrink-0 place-items-center rounded-[0.75rem] border ${checked ? "border-primary/30 bg-primary/10 text-secondary" : "border-white/[0.08] bg-black/20 text-text-muted"}`}>
                  {mode.icon}
                </span>
                <span className="min-w-0">
                  <strong className="block text-[0.875rem] font-semibold text-current">{mode.title}</strong>
                  <span className="mt-1 block font-mono text-[0.625rem] text-text-muted">{mode.fee}</span>
                </span>
              </div>
              <span className="sr-only">{mode.description}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
