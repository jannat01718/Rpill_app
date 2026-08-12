import { TabsList, TabsTrigger } from "@/components/ui";

export function RewardsTabs() {
  return (
    <TabsList className="grid w-full grid-cols-5 overflow-visible" aria-label="Rewards program sections">
      <TabsTrigger className="w-full min-w-0 px-1 text-[0.625rem] sm:px-2 sm:text-[0.6875rem]" value="earn">Earn Points</TabsTrigger>
      <TabsTrigger className="w-full min-w-0 px-1 text-[0.625rem] sm:px-2 sm:text-[0.6875rem]" value="airdrop">Airdrop</TabsTrigger>
      <TabsTrigger className="w-full min-w-0 px-1 text-[0.625rem] sm:px-2 sm:text-[0.6875rem]" value="claims">ETH Claims</TabsTrigger>
      <TabsTrigger className="w-full min-w-0 px-1 text-[0.625rem] sm:px-2 sm:text-[0.6875rem]" value="history">History</TabsTrigger>
      <TabsTrigger className="w-full min-w-0 px-1 text-[0.625rem] sm:px-2 sm:text-[0.6875rem]" value="rules">Rules</TabsTrigger>
    </TabsList>
  );
}
