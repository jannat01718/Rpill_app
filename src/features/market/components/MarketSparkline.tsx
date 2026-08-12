export function MarketSparkline() {
  return (
    <svg
      viewBox="0 0 600 120"
      preserveAspectRatio="none"
      role="img"
      aria-label="Illustrative 24-hour momentum sparkline"
      className="h-28 w-full"
    >
      <path d="M0 30H600M0 60H600M0 90H600" stroke="currentColor" className="text-border" strokeWidth="1" />
      <path
        d="M0 105 C50 93 72 99 106 79 S162 83 202 55 S269 64 311 45 S360 44 402 30 S470 34 512 17 S560 18 600 5"
        fill="none"
        stroke="currentColor"
        className="text-primary"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
