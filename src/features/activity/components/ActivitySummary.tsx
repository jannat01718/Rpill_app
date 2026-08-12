import { Card } from "@/components/ui";

export function ActivitySummary({ paused, visibleEvents, buysAndLaunches, rewards }: { paused: boolean; visibleEvents: number; buysAndLaunches: number; rewards: number }) {
  const metrics = [
    ["Feed status", paused ? "Paused" : "Live"],
    ["Visible events", String(visibleEvents)],
    ["Buys / launches", String(buysAndLaunches)],
    ["Rewards", String(rewards)],
  ];
  return (
    <section className="rp-panel grid min-w-0 grid-cols-2 overflow-hidden lg:grid-cols-4" aria-label="Activity summary">
      {metrics.map(([label, value], index) => (
        <Card key={label} className={`min-w-0 rounded-none border-0 bg-transparent p-4 shadow-none ${index % 2 === 0 ? "border-r border-border" : ""} ${index < 2 ? "border-b border-border lg:border-b-0" : ""} ${index === 1 ? "lg:border-r" : ""} ${index === 2 ? "lg:border-r" : ""}`}>
          <p className="font-mono text-[0.625rem] font-semibold uppercase tracking-[0.07em] text-text-muted">{label}</p>
          <p className="mt-2 break-words text-[1.15rem] font-semibold tracking-[-0.035em] tabular-nums text-text-primary">{value}</p>
        </Card>
      ))}
    </section>
  );
}
