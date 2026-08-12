import Link from "next/link";
import { PlusIcon } from "@/components/icons/AppIcons";
import { PageHeader } from "@/components/layout";

export function MarketHero() {
  return (
    <PageHeader
      eyebrow="Live market"
      title="Discover launches before they migrate."
      description="Track creator identity, bonding-curve progress and market signals from one focused launchpad workspace."
      actions={
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <Link
            href="/launch"
            className="rp-primary-button inline-flex min-w-0 items-center justify-center gap-2 px-4 text-[0.75rem] font-semibold"
          >
            <PlusIcon size={16} />
            Create token
          </Link>
          <a
            href="#live-launches"
            className="rp-control inline-flex min-w-0 items-center justify-center px-4 text-[0.75rem] font-semibold"
          >
            Explore market
          </a>
        </div>
      }
    />
  );
}
