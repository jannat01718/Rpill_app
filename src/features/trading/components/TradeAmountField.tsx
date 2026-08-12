export interface TradeAmountFieldProps {
  side: "buy" | "sell";
  value: string;
  asset: string;
  balanceText: string;
  error?: string | null;
  disabled?: boolean;
  onChange: (value: string) => void;
}

export function TradeAmountField({ side, value, asset, balanceText, error, disabled, onChange }: TradeAmountFieldProps) {
  const inputId = `trade-${side}-amount`;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="min-w-0">
      <div className="mb-2 flex min-w-0 items-end justify-between gap-3">
        <label htmlFor={inputId} className="text-[0.6875rem] font-semibold text-text-secondary">{side === "buy" ? "You pay" : "You sell"}</label>
        <span className="min-w-0 truncate text-right font-mono text-[0.625rem] text-text-muted" title={balanceText}>Balance {balanceText}</span>
      </div>

      <div className={[
        "grid min-h-[4.125rem] min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[0.6875rem] border bg-[linear-gradient(180deg,#111215,#0d0e10)] px-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.022)]",
        error ? "border-danger/70" : "border-border focus-within:border-primary/60 focus-within:ring-3 focus-within:ring-primary/10",
      ].join(" ")}>
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="0.00"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={errorId}
          className="min-w-0 w-full appearance-none bg-transparent py-2 text-[1.35rem] font-semibold tabular-nums tracking-[-0.03em] text-text-primary outline-none placeholder:text-text-muted disabled:cursor-not-allowed disabled:opacity-50"
        />
        <span className="shrink-0 rounded-[0.5rem] border border-border bg-white/[0.03] px-2.5 py-1.5 font-mono text-[0.625rem] font-bold text-text-primary">{asset}</span>
      </div>

      {error ? <p id={errorId} role="alert" className="mt-1.5 text-[0.625rem] text-danger">{error}</p> : null}
    </div>
  );
}
