const tradeNumber = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 8,
});

const usdNumber = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function formatTradeNumber(value: number) {
  if (!Number.isFinite(value)) return "0";
  if (value !== 0 && Math.abs(value) < 0.00000001) return value.toExponential(3);
  return tradeNumber.format(value);
}

export function formatTradeAsset(value: number, asset: string) {
  return `${formatTradeNumber(value)} ${asset}`;
}

export function formatTradeUsd(value: number) {
  return usdNumber.format(Number.isFinite(value) ? value : 0);
}

export function validateTradeInput(value: string) {
  const normalized = value.trim();
  if (!normalized) return { valid: true, amount: 0, empty: true };
  const syntaxValid = /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized);
  const parsed = Number(normalized);
  const valid = syntaxValid && Number.isFinite(parsed) && parsed >= 0;
  return { valid, amount: valid ? parsed : 0, empty: false };
}

export function parseTradeInput(value: string) {
  return validateTradeInput(value).amount;
}
