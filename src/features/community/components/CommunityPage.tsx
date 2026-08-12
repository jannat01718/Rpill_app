import { PageHeader } from "@/components/layout";
import { ServiceUnavailable } from "@/components/ui";
import { RpillApiClientError } from "@/lib/api/rpillApiClient";
import { communityAdapter } from "../adapters/CommunityAdapter";
import { CommunityLiveSurface } from "./CommunityLiveSurface";

export async function CommunityPage() {
  let data;
  try {
    data = await Promise.all([
      communityAdapter.listRooms(),
      communityAdapter.listPulse(),
      communityAdapter.getVerifiedTrades24h(),
    ]);
  } catch (error) {
    if (!(error instanceof RpillApiClientError)) throw error;
    return <ServiceUnavailable title="Community data is unavailable" />;
  }
  const [rooms, pulse, verifiedTrades24h] = data;

  return (
    <div className="min-w-0" data-testid="community-page">
      <div className="grid min-w-0 gap-4 sm:gap-5">
        <section className="rp-panel relative overflow-hidden p-5 sm:p-6">
          <div className="pointer-events-none absolute -right-20 -bottom-24 size-56 rounded-full border border-primary/10 shadow-[0_0_0_2.4rem_rgba(236,69,79,0.018),0_0_0_4.8rem_rgba(236,69,79,0.01)]" />
          <div className="relative z-10">
            <PageHeader
              eyebrow="Community"
              title="Token communities"
              description="Follow live token rooms, verified trades, creator announcements and market discussion."
            />
          </div>
        </section>
        <CommunityLiveSurface initialRooms={rooms} initialPulse={pulse} initialVerifiedTrades24h={verifiedTrades24h} />
      </div>
    </div>
  );
}
