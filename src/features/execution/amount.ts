export function decimalToRaw(value:string,decimals=18):string{
  const trimmed=value.trim();
  if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed))throw new Error("Enter a valid positive decimal amount.");
  const [wholePart,fraction=""]=trimmed.split(".");const whole=wholePart||"0";
  if(fraction.length>decimals)throw new Error(`Amount supports at most ${decimals} decimal places.`);
  const combined=`${whole}${fraction.padEnd(decimals,"0")}`.replace(/^0+(?=\d)/,"");
  return BigInt(combined||"0").toString();
}
