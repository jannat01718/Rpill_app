import { Badge, Card } from "@/components/ui";
import { formatAccountDate } from "../format";
import type { AccountActivityItem } from "../types";

export function AccountActivity({ activity }: { activity: readonly AccountActivityItem[] }) {
  return (
    <Card className="min-w-0 divide-y divide-border" data-testid="account-activity">
      {activity.map((item) => (
        <div key={item.id} className="flex min-w-0 flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold text-text-secondary">{item.title}</h3><Badge>{item.status}</Badge></div><p className="mt-1 text-xs leading-5 text-text-secondary">{item.detail}</p></div>
          <div className="shrink-0 sm:text-right"><p className="text-sm font-semibold text-text-secondary">{item.valueLabel}</p><p className="mt-1 text-xs text-text-muted">{formatAccountDate(item.occurredAtIso)}</p></div>
        </div>
      ))}
    </Card>
  );
}
