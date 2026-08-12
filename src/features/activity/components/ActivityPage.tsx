import { PageHeader } from "@/components/layout";
import { ServiceUnavailable } from "@/components/ui";
import { RpillApiClientError } from "@/lib/api/rpillApiClient";
import { activityDataAdapter } from "../adapters/ActivityDataAdapter";
import { ActivityHub } from "./ActivityHub";

export async function ActivityPage() {
  let snapshot;
  try {
    snapshot = await activityDataAdapter.getSnapshot();
  } catch (error) {
    if (!(error instanceof RpillApiClientError)) throw error;
    return <ServiceUnavailable title="Activity data is unavailable" />;
  }
  return (
    <div className="min-w-0">
      <div className="relative overflow-hidden rounded-[1.125rem] border border-primary/15 bg-[radial-gradient(circle_at_92%_32%,rgba(236,69,79,0.14),transparent_35%),linear-gradient(145deg,#0a0d12,#080a0e_62%,#100b0e)] p-5 shadow-[0_30px_70px_rgba(0,0,0,0.3)] sm:p-6">
        <PageHeader eyebrow="Network" title="Live activity" description="Search and filter the indexed Rpill activity stream. Events are served by the configured backend/indexer and fail closed when that integration is unavailable." />
        <div className="pointer-events-none absolute -right-24 -top-20 size-72 rounded-full border border-primary/10 shadow-[0_0_0_40px_rgba(236,69,79,0.018),0_0_0_80px_rgba(236,69,79,0.012)]" aria-hidden="true" />
      </div>
      <div className="mt-4"><ActivityHub snapshot={snapshot} /></div>
    </div>
  );
}
