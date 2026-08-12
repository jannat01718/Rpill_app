"use client";

import { useCallback, useMemo, useState } from "react";
import { formatUnits } from "viem";
import { useBalance, useConnect, useConnection, useConnectors, useDisconnect } from "wagmi";
import { getRpillChainByChainId, getRpillChainByNetworkId, type RpillNetworkId } from "@/config/chains";
import { formatEthBalance, shortenWalletAddress } from "../format";
import { isEip1193Provider, normalizeWalletError, switchOrAddInjectedChain } from "../networkSwitch";
import type { WalletViewState } from "../types";
import { rpillApiFetch } from "@/lib/api/rpillApiClient";

function numberFromBalance(value: bigint | undefined, decimals: number | undefined): number {
  if (value === undefined || decimals === undefined) return 0;
  const parsed = Number(formatUnits(value, decimals));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function useRpillWallet() {
  const walletConnection = useConnection();
  const connectors = useConnectors();
  const connectMutation = useConnect();
  const disconnectMutation = useDisconnect();
  const [requestError, setRequestError] = useState<string | null>(null);
  const [switchingNetwork, setSwitchingNetwork] = useState(false);
  const currentNetwork = getRpillChainByChainId(walletConnection.chainId);
  const balance = useBalance({
    address: walletConnection.address,
    chainId: currentNetwork?.chainId,
    query: { enabled: Boolean(walletConnection.address && currentNetwork) },
  });
  const ethBalance = numberFromBalance(balance.data?.value, balance.data?.decimals);

  const state: WalletViewState = useMemo(() => ({
    status: walletConnection.status,
    connected: walletConnection.status === "connected" && Boolean(walletConnection.address),
    address: walletConnection.address,
    fullAddress: walletConnection.address,
    shortAddress: shortenWalletAddress(walletConnection.address),
    chainId: walletConnection.chainId,
    networkId: currentNetwork?.id,
    networkName: currentNetwork?.name ?? (walletConnection.chainId ? `Unsupported chain ${walletConnection.chainId}` : "No network"),
    supportedChain: Boolean(currentNetwork),
    ethBalance,
    formattedEthBalance: formatEthBalance(ethBalance),
    connectorName: walletConnection.connector?.name,
    error: requestError ?? (connectMutation.error ? normalizeWalletError(connectMutation.error).message : null),
  }), [
    walletConnection.address,
    walletConnection.chainId,
    walletConnection.connector?.name,
    walletConnection.status,
    connectMutation.error,
    currentNetwork,
    ethBalance,
    requestError,
  ]);

  const connectConnector = useCallback(async (connectorUid: string) => {
    setRequestError(null);
    const connector = connectors.find((item) => item.uid === connectorUid);
    if (!connector) {
      setRequestError("The selected wallet is no longer available in this browser.");
      return false;
    }
    try {
      const connectorProvider = await connector.getProvider();
      if (!isEip1193Provider(connectorProvider)) {
        setRequestError("The selected wallet does not expose a compatible EVM provider.");
        return false;
      }
      await connectMutation.mutateAsync({ connector });
      return true;
    } catch (error) {
      const normalized = normalizeWalletError(error);
      setRequestError(normalized.code === undefined ? "The selected wallet could not be connected." : normalized.message);
      return false;
    }
  }, [connectMutation, connectors]);

  const connect = useCallback(async () => {
    setRequestError(null);

    // Prefer an actually usable injected provider. A configured/discovered
    // connector may still be stale (especially on mobile Chrome), so a failed
    // direct attempt MUST continue to WalletConnect instead of returning early.
    for (const connector of connectors.filter((item) => item.type === "injected")) {
      try {
        const provider = await connector.getProvider();
        if (!isEip1193Provider(provider)) continue;
        const connected = await connectConnector(connector.uid);
        if (connected) return true;
      } catch {
        // Continue to WalletConnect fallback.
      }
    }

    const walletConnectConnector = connectors.find((item) =>
      item.type === "walletConnect" || item.name.toLowerCase().replace(/[^a-z0-9]/g, "") === "walletconnect",
    );
    if (walletConnectConnector) return connectConnector(walletConnectConnector.uid);

    setRequestError("No compatible wallet was detected and WalletConnect is not configured.");
    return false;
  }, [connectConnector, connectors]);

  const disconnect = useCallback(async () => {
    setRequestError(null);
    try {
      // Revoke the server-side signed-wallet session before dropping the local
      // connector. A missing/unavailable backend must not trap the user in a
      // connected wallet state, so logout remains best-effort here.
      await rpillApiFetch<{ revoked: boolean }>("/api/v1/auth/logout", { method: "POST" }).catch(() => undefined);
      await disconnectMutation.mutateAsync(
        walletConnection.connector ? { connector: walletConnection.connector } : {},
      );
    } catch (error) {
      setRequestError(normalizeWalletError(error).message);
    }
  }, [disconnectMutation, walletConnection.connector]);

  const switchNetwork = useCallback(async (networkId: RpillNetworkId) => {
    setRequestError(null);
    if (!walletConnection.connector) {
      setRequestError("Connect a wallet before switching networks.");
      return false;
    }
    setSwitchingNetwork(true);
    try {
      const connectorProvider = await walletConnection.connector.getProvider();
      const provider = isEip1193Provider(connectorProvider)
        ? connectorProvider
        : (typeof window !== "undefined" && isEip1193Provider(window.ethereum) ? window.ethereum : null);
      if (!provider) throw new Error("The connected wallet does not expose an EIP-1193 provider.");
      await switchOrAddInjectedChain(provider, getRpillChainByNetworkId(networkId));
      return true;
    } catch (error) {
      setRequestError(normalizeWalletError(error).message);
      return false;
    } finally {
      setSwitchingNetwork(false);
    }
  }, [walletConnection.connector]);


  const getProvider = useCallback(async () => {
    const connectorProvider = walletConnection.connector ? await walletConnection.connector.getProvider() : (typeof window !== "undefined" ? window.ethereum : undefined);
    if (!isEip1193Provider(connectorProvider)) throw new Error("The connected wallet does not expose an EIP-1193 provider.");
    return connectorProvider;
  }, [walletConnection.connector]);

  const copyAddress = useCallback(async () => {
    if (!walletConnection.address) return false;
    try {
      await navigator.clipboard.writeText(walletConnection.address);
      return true;
    } catch {
      setRequestError("Clipboard access is unavailable.");
      return false;
    }
  }, [walletConnection.address]);

  const isNetworkMismatch = useCallback((networkId: RpillNetworkId) => {
    if (!state.connected) return false;
    return getRpillChainByNetworkId(networkId).chainId !== state.chainId;
  }, [state.chainId, state.connected]);

  const clearError = useCallback(() => setRequestError(null), []);

  return {
    ...state,
    connect,
    connectConnector,
    availableConnectors: connectors.map((connector) => ({
      uid: connector.uid,
      name: connector.name,
      type: connector.type,
      icon: typeof connector.icon === "string" ? connector.icon : undefined,
    })),
    disconnect,
    switchNetwork,
    copyAddress,
    isNetworkMismatch,
    connecting: walletConnection.isConnecting || walletConnection.isReconnecting || connectMutation.isPending,
    disconnecting: disconnectMutation.isPending,
    switchingNetwork,
    balanceLoading: balance.isLoading,
    refetchBalance: balance.refetch,
    getProvider,
    clearError,
  };
}
