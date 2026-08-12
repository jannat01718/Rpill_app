export interface WalletCatalogItem {
  id: string;
  name: string;
  shortName: string;
  aliases: readonly string[];
  website: string;
  iconSrc?: string;
}

const icon = (name: string, color: string) => `https://cdn.simpleicons.org/${name}/${color.replace("#", "")}`;

export const featuredWallets: readonly WalletCatalogItem[] = [
  { id: "binance", name: "Binance Wallet", shortName: "BW", aliases: ["binance wallet", "binance web3 wallet", "binance"], website: "https://www.binance.com/en/web3wallet", iconSrc: icon("binance", "#F3BA2F") },
  { id: "trust", name: "Trust Wallet", shortName: "TW", aliases: ["trust wallet", "trust"], website: "https://trustwallet.com/download", iconSrc: icon("trustwallet", "#3375BB") },
  { id: "okx", name: "OKX Wallet", shortName: "OK", aliases: ["okx wallet", "okx"], website: "https://www.okx.com/web3", iconSrc: icon("okx", "#FFFFFF") },
  { id: "safepal", name: "SafePal", shortName: "SP", aliases: ["safepal", "safe pal"], website: "https://www.safepal.com/download", iconSrc: icon("safepal", "#625BF7") },
  { id: "tokenpocket", name: "TokenPocket", shortName: "TP", aliases: ["tokenpocket", "token pocket"], website: "https://www.tokenpocket.pro/", iconSrc: icon("tokenpocket", "#24A6E6") },
  { id: "metamask", name: "MetaMask", shortName: "MM", aliases: ["metamask", "meta mask"], website: "https://metamask.io/download/", iconSrc: icon("metamask", "#F6851B") },
] as const;

export const moreWallets: readonly WalletCatalogItem[] = [
  { id: "bitget", name: "Bitget Wallet", shortName: "BG", aliases: ["bitget wallet", "bitkeep", "bitget"], website: "https://web3.bitget.com/", iconSrc: icon("bitget", "#00D5FF") },
  { id: "coinbase", name: "Coinbase Wallet", shortName: "CB", aliases: ["coinbase wallet", "coinbase"], website: "https://www.coinbase.com/wallet", iconSrc: icon("coinbase", "#0052FF") },
  { id: "rabby", name: "Rabby Wallet", shortName: "RB", aliases: ["rabby wallet", "rabby"], website: "https://rabby.io/", iconSrc: icon("rabbywallet", "#7084FF") },
  { id: "rainbow", name: "Rainbow", shortName: "RW", aliases: ["rainbow wallet", "rainbow"], website: "https://rainbow.me/", iconSrc: icon("rainbow", "#7A5CFA") },
  { id: "phantom", name: "Phantom", shortName: "PH", aliases: ["phantom wallet", "phantom"], website: "https://phantom.com/", iconSrc: icon("phantom", "#AB9FF2") },
  { id: "oneinch", name: "1inch Wallet", shortName: "1I", aliases: ["1inch wallet", "1inch"], website: "https://1inch.io/wallet/", iconSrc: icon("1inch", "#1B314F") },
  { id: "best", name: "Best Wallet", shortName: "BE", aliases: ["best wallet", "bestwallet"], website: "https://bestwallet.com/", iconSrc: icon("walletconnect", "#3B99FC") },
  { id: "bifrost", name: "Bifrost Wallet", shortName: "BF", aliases: ["bifrost wallet", "bifrost"], website: "https://www.bifrostwallet.com/", iconSrc: icon("bifrost", "#5A6BFF") },
  { id: "bitverse", name: "Bitverse Wallet", shortName: "BV", aliases: ["bitverse wallet", "bitverse"], website: "https://bitverse.zone/", iconSrc: icon("v", "#24D39A") },
  { id: "bybit", name: "Bybit Wallet", shortName: "BY", aliases: ["bybit wallet", "bybit"], website: "https://www.bybit.com/web3", iconSrc: icon("bybit", "#F7A600") },
  { id: "zerion", name: "Zerion", shortName: "ZE", aliases: ["zerion wallet", "zerion"], website: "https://zerion.io/", iconSrc: icon("zerion", "#8B7CFF") },
  { id: "uniswap", name: "Uniswap Wallet", shortName: "UN", aliases: ["uniswap wallet", "uniswap"], website: "https://wallet.uniswap.org/", iconSrc: icon("uniswap", "#FF007A") },
] as const;

export function normalizeWalletName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
