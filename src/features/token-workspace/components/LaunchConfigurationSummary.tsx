import { Card } from "@/components/ui";
import type { TokenLaunchConfigItem } from "../types";

export function LaunchConfigurationSummary({ items }: { items: readonly TokenLaunchConfigItem[] }) {
  return (
    <Card className="p-3" data-testid="token-launch-config">
      <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <h2 className="text-sm font-semibold text-text-primary">Immutable launch configuration</h2>
        <p className="text-[0.625rem] leading-4 text-text-muted sm:max-w-[26rem] sm:text-right">Locked launch parameters from the token configuration.</p>
      </div>
      <dl className="mt-2.5 grid min-w-0 grid-cols-2 gap-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="min-w-0 rounded-control border border-border bg-background-raised px-2.5 py-2">
            <dt className="truncate text-[0.625rem] text-text-muted">{item.label}</dt>
            <dd className="mt-0.5 min-w-0 break-words text-[0.6875rem] font-semibold leading-4 text-text-primary">{item.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
