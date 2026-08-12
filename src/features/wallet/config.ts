import { createConfig, http } from "wagmi";
import { injected } from "@wagmi/connectors/injected";
import { walletConnect } from "@wagmi/connectors/walletConnect";
import { base, sepolia } from "viem/chains";
import { robinhoodMainnet } from "@/config/chains";
import { getConfiguredRpcUrl } from "./rpc";

const walletConnectProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim();
const canInitializeBrowserConnectors = typeof window !== "undefined";

const connectors = [
  injected(),
  ...(walletConnectProjectId && canInitializeBrowserConnectors
    ? [
        walletConnect({
          projectId: walletConnectProjectId,
          showQrModal: true,
          qrModalOptions: { themeMode: "dark" },
        }),
      ]
    : []),
];

/**
 * Production wallet configuration.
 * - injected(): browser/EIP-6963 wallets such as MetaMask, Trust, OKX, Binance, etc.
 * - walletConnect(): mobile/desktop bridge when a wallet is not injected into the browser.
 *
 * WalletConnect is enabled only when NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is present.
 */
export const wagmiConfig = createConfig({
  chains: [sepolia, robinhoodMainnet, base],
  connectors,
  transports: {
    [sepolia.id]: http(getConfiguredRpcUrl("sepolia")),
    [robinhoodMainnet.id]: http(getConfiguredRpcUrl("robinhood")),
    [base.id]: http(getConfiguredRpcUrl("base")),
  },
  ssr: true,
});
