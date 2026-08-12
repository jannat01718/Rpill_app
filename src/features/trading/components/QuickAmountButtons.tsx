export interface QuickAmountButtonsProps {
  side: "buy" | "sell";
  disabled?: boolean;
  onSelect: (value: string) => void;
}

const buyValues = ["0.1", "0.5", "1", "Max"] as const;
const sellValues = ["25%", "50%", "75%", "Max"] as const;

export function QuickAmountButtons({ side, disabled, onSelect }: QuickAmountButtonsProps) {
  const values = side === "buy" ? buyValues : sellValues;

  return (
    <div className="grid min-w-0 grid-cols-4 gap-2" aria-label={`${side === "buy" ? "Buy" : "Sell"} quick amounts`}>
      {values.map((value) => (
        <button
          key={value}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(value)}
          className="min-h-9 min-w-0 rounded-[0.5rem] border border-border bg-[#17181b] px-1.5 font-mono text-[0.625rem] font-semibold text-text-muted transition-colors hover:border-border-strong hover:bg-[#1f2024] hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {value}
        </button>
      ))}
    </div>
  );
}
