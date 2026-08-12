import Link from "next/link";
import { Card } from "@/components/ui";
import type { TokenWorkspaceData } from "../types";

export function TokenCommunityPreview({ token }: { token: TokenWorkspaceData }) {
  return (
    <Card className="p-3 sm:p-4" data-testid="token-community-preview">
      <h2 className="text-base font-semibold text-text-primary">Community</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">
        The token workspace reserves this tab for {token.market.name} chat and room activity. Realtime messages, moderation and persistence are intentionally deferred to the CommunityAdapter stage; no production backend is being invented here.
      </p>
      <Link
        href="/rooms"
        className="mt-4 inline-flex min-h-11 items-center rounded-control border border-border-strong bg-surface-raised px-4 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-hover"
      >
        Open Community
      </Link>
    </Card>
  );
}
