"use client";

import { useState } from "react";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { rewardsProgram } from "@/config/rewards";
import { useRpillWallet } from "@/features/wallet";
import { ensureBackendWalletSession } from "@/features/execution";
import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { CommunityTask, RewardTaskId } from "../types";
import { formatPoints } from "../format";

export function CommunityTaskList({
  tasks,
  startingSocialPoints,
  walletConnected,
  walletConnecting = false,
  onConnectWallet,
}: {
  tasks: readonly CommunityTask[];
  startingSocialPoints: number;
  walletConnected: boolean;
  walletConnecting?: boolean;
  onConnectWallet: () => void;
}) {
  const [completedIds, setCompletedIds] = useState<RewardTaskId[]>(tasks.filter((task) => task.status === "verified").map((task) => task.id));
  const [socialPoints, setSocialPoints] = useState(startingSocialPoints);
  const [busyId, setBusyId] = useState<RewardTaskId | null>(null);
  const [notice, setNotice] = useState("Social verification is executed by the configured production provider. If no trusted provider is configured, verification fails closed.");
  const liveWallet = useRpillWallet();

  const verify = async (taskId: RewardTaskId) => {
    if (!walletConnected || !liveWallet.address || !liveWallet.chainId) {
      setNotice("Connect a supported wallet before social verification.");
      onConnectWallet();
      return;
    }
    if (completedIds.includes(taskId)) {
      setNotice("This task has already been credited. Duplicate credit was blocked by the rewards ledger.");
      return;
    }
    setBusyId(taskId);
    try {
      const provider = await liveWallet.getProvider();
      await ensureBackendWalletSession(provider, liveWallet.address, liveWallet.chainId);
      const result = await rpillApiFetch<{ verified: boolean; awardedPoints: number }>("/api/v1/rewards/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ taskId }) });
      if (result.verified) {
        setCompletedIds((current) => [...current, taskId]);
        setSocialPoints((current) => current + result.awardedPoints);
        setNotice(result.awardedPoints > 0 ? `Verified. +${result.awardedPoints} Points credited.` : "Verified. This task was already credited previously.");
      } else setNotice("The social provider could not verify this task.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Social verification failed."); }
    finally { setBusyId(null); }
  };

  return (
    <Card data-testid="community-tasks">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Community tasks</CardTitle>
            <CardDescription>Complete one-time verified social actions for Season 1 Points.</CardDescription>
          </div>
          <Badge tone="primary">Social Points {formatPoints(socialPoints)}</Badge>
        </div>
      </CardHeader>
      <CardContent className="grid gap-3">
        <p className="rounded-[0.75rem] border border-warning/30 bg-warning/10 p-3 text-xs leading-5 text-text-secondary" role="status">{notice}</p>
        <div className="grid gap-2">
          {tasks.map((task) => {
            const completed = completedIds.includes(task.id);
            return (
              <div key={task.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5 rounded-[0.75rem] border border-border bg-[#0d0e10] p-3 sm:gap-3 sm:p-3.5" data-testid={`reward-task-${task.id}`}>
                <div className="min-w-0">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-text-primary">{task.label}</p>
                    {completed ? <Badge tone="success">Verified</Badge> : null}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-text-secondary">{task.detail}</p>
                </div>
                <div className="flex shrink-0 justify-end">
                  <Button
                    size="compact"
                    variant={completed ? "secondary" : "primary"}
                    loading={busyId === task.id}
                    disabled={completed}
                    onClick={() => verify(task.id)}
                    className="min-w-[7.75rem] shrink-0 whitespace-nowrap px-3 sm:min-w-[9rem]"
                  >
                    {completed ? "Credited" : walletConnected ? `Verify +${rewardsProgram.socialTaskPoints}` : walletConnecting ? "Connecting…" : "Connect wallet"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
