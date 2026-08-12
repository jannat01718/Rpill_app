"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDownIcon, WalletIcon } from "@/components/icons/AppIcons";
import { AddressCopy, Badge, Button, Card, Modal } from "@/components/ui";
import { supportedNetworks } from "@/config/networks";
import { useRpillWallet } from "../hooks/useRpillWallet";
import { featuredWallets, moreWallets, normalizeWalletName, type WalletCatalogItem } from "../walletCatalog";

type WalletModalView = "featured" | "more";

function WalletMark({ wallet, connectorIcon }: { wallet: WalletCatalogItem; connectorIcon?: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = connectorIcon || wallet.iconSrc;

  if (imageSrc && !imageFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageSrc}
        alt=""
        className="size-11 rounded-[0.85rem] border border-white/10 bg-white/[0.045] object-cover p-1.5"
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <span className="grid size-11 place-items-center rounded-[0.85rem] border border-border-strong bg-white/[0.045] font-mono text-[0.6875rem] font-bold tracking-[-0.04em] text-text-primary" aria-hidden="true">
      {wallet.shortName}
    </span>
  );
}

export function WalletModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const wallet = useRpillWallet();
  const [view, setView] = useState<WalletModalView>("featured");
  const [selectedWalletId, setSelectedWalletId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const clearWalletError = wallet.clearError;

  useEffect(() => {
    if (!open) {
      setView("featured");
      setSelectedWalletId(null);
      setNotice(null);
      clearWalletError();
    }
  }, [clearWalletError, open]);

  const walletConnectConnector = useMemo(() => wallet.availableConnectors.find((candidate) => {
    const normalizedName = normalizeWalletName(candidate.name);
    return candidate.type === "walletConnect" || normalizedName === "walletconnect" || normalizedName === "wallet connect";
  }), [wallet.availableConnectors]);

  const connectorByWalletId = useMemo(() => {
    const entries = [...featuredWallets, ...moreWallets].map((catalogWallet) => {
      const connector = wallet.availableConnectors.find((candidate) => {
        const connectorName = normalizeWalletName(candidate.name);
        return catalogWallet.aliases.some((alias) => {
          const normalizedAlias = normalizeWalletName(alias);
          return connectorName === normalizedAlias || connectorName.includes(normalizedAlias) || normalizedAlias.includes(connectorName);
        });
      });
      return [catalogWallet.id, connector] as const;
    });
    return new Map(entries);
  }, [wallet.availableConnectors]);

  async function chooseWallet(catalogWallet: WalletCatalogItem) {
    setNotice(null);
    clearWalletError();
    const connector = connectorByWalletId.get(catalogWallet.id);
    if (connector) {
      setSelectedWalletId(catalogWallet.id);
      const connected = await wallet.connectConnector(connector.uid);
      if (connected) {
        setSelectedWalletId(null);
        setNotice(`${catalogWallet.name} connected.`);
        return;
      }

      // Mobile browsers can expose a stale/discovered injected connector that
      // cannot actually open the wallet. Fall back to WalletConnect instead of
      // silently stopping after the failed direct attempt.
      if (walletConnectConnector && walletConnectConnector.uid !== connector.uid) {
        setNotice(`Direct ${catalogWallet.name} connection was unavailable. Opening WalletConnect…`);
        const walletConnectConnected = await wallet.connectConnector(walletConnectConnector.uid);
        setSelectedWalletId(null);
        if (walletConnectConnected) setNotice(`${catalogWallet.name} connected through WalletConnect.`);
        return;
      }

      setSelectedWalletId(null);
      return;
    }

    if (walletConnectConnector) {
      setSelectedWalletId(catalogWallet.id);
      const connected = await wallet.connectConnector(walletConnectConnector.uid);
      setSelectedWalletId(null);
      if (connected) setNotice(`${catalogWallet.name} connected through WalletConnect.`);
      return;
    }

    setNotice(`${catalogWallet.name} was not detected and WalletConnect is unavailable. Opening the official wallet site.`);
    window.open(catalogWallet.website, "_blank", "noopener,noreferrer");
  }

  const modalTitle = wallet.connected ? "Wallet" : view === "more" ? "More Wallets" : "Connect Wallet";
  const modalDescription = wallet.connected
    ? undefined
    : view === "more"
      ? "Choose another EVM wallet. Direct browser wallets are tried first; WalletConnect is the mobile fallback."
      : "Choose how you'd like to connect. Direct browser wallets are tried first; mobile wallets fall back to WalletConnect.";

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={modalTitle}
      description={modalDescription}
      className={!wallet.connected ? "max-w-[36rem]" : undefined}
    >
      {!wallet.connected ? (
        <div className="grid gap-4">
          {view === "more" ? (
            <button
              type="button"
              className="flex w-fit items-center gap-2 text-[0.75rem] font-medium text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              onClick={() => setView("featured")}
            >
              <span aria-hidden="true">‹</span>
              Back
            </button>
          ) : null}

          <div className="grid gap-2">
            <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-text-muted">Wallet</p>

            {view === "featured" ? (
              <>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {featuredWallets.map((catalogWallet) => {
                    const connector = connectorByWalletId.get(catalogWallet.id);
                    const loading = selectedWalletId === catalogWallet.id && wallet.connecting;
                    return (
                      <button
                        key={catalogWallet.id}
                        type="button"
                        className="group grid min-h-[8.5rem] min-w-0 place-items-center content-center gap-2 rounded-[0.95rem] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,0.035),rgba(255,255,255,0.02))] p-3 text-center transition-colors hover:border-border-strong hover:bg-white/[0.045] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-wait disabled:opacity-70"
                        disabled={wallet.connecting}
                        onClick={() => void chooseWallet(catalogWallet)}
                        aria-label={`Connect ${catalogWallet.name}`}
                      >
                        <WalletMark wallet={catalogWallet} connectorIcon={connector?.icon} />
                        <span className="min-w-0 text-[0.8125rem] font-medium leading-5 text-text-primary">{catalogWallet.name}</span>
                        <span className={connector ? "text-[0.6875rem] font-medium text-success" : "text-[0.6875rem] font-medium text-warning"}>
                          {loading ? "Connecting…" : connector ? "Direct / WalletConnect" : walletConnectConnector ? "WalletConnect" : "Install"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="flex min-h-14 w-full items-center justify-between gap-3 rounded-[0.95rem] border border-dashed border-border-strong bg-white/[0.018] px-4 py-3 text-left transition-colors hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  onClick={() => setView("more")}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-[0.625rem] border border-border bg-white/[0.035] text-text-secondary"><WalletIcon size={18} /></span>
                    <span className="text-[0.875rem] font-medium text-text-primary">More Wallets</span>
                  </span>
                  <ChevronDownIcon className="-rotate-90 text-text-muted" size={18} />
                </button>
              </>
            ) : (
              <div className="grid gap-2">
                {moreWallets.map((catalogWallet) => {
                  const connector = connectorByWalletId.get(catalogWallet.id);
                  const loading = selectedWalletId === catalogWallet.id && wallet.connecting;
                  return (
                    <button
                      key={catalogWallet.id}
                      type="button"
                      className="flex min-h-16 w-full min-w-0 items-center justify-between gap-3 rounded-[0.95rem] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.018))] px-3.5 py-2.5 text-left transition-colors hover:border-border-strong hover:bg-white/[0.045] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-wait disabled:opacity-70"
                      disabled={wallet.connecting}
                      onClick={() => void chooseWallet(catalogWallet)}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <WalletMark wallet={catalogWallet} connectorIcon={connector?.icon} />
                        <span className="min-w-0">
                          <span className="block truncate text-[0.875rem] font-medium text-text-primary">{catalogWallet.name}</span>
                          <span className={connector ? "mt-0.5 block text-[0.6875rem] text-success" : "mt-0.5 block text-[0.6875rem] text-text-muted"}>
                            {loading ? "Connecting…" : connector ? "Direct with WalletConnect fallback" : walletConnectConnector ? "Connect with WalletConnect" : "Open official wallet"}
                          </span>
                        </span>
                      </span>
                      <span className="text-[1rem] text-text-muted" aria-hidden="true">›</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {notice ? <p className="rounded-[0.75rem] border border-border bg-white/[0.02] px-3 py-2 text-[0.625rem] leading-5 text-text-secondary" role="status">{notice}</p> : null}
          {wallet.error ? <p className="text-[0.625rem] leading-5 text-danger" role="alert">{wallet.error}</p> : null}
          <p className="text-[0.625rem] leading-5 text-text-muted">EVM wallets connect through an injected browser provider or WalletConnect. No social-login provider is included.</p>
        </div>
      ) : (
        <div className="grid min-w-0 gap-4">
          <Card className="min-w-0 overflow-hidden rounded-[0.95rem] p-4">
            <div className="grid min-w-0 grid-cols-[4rem_minmax(0,1fr)] gap-3.5 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:items-center">
              <span className="grid size-16 place-items-center rounded-full bg-[conic-gradient(var(--rp-color-primary),var(--rp-color-secondary),var(--rp-color-primary-strong),var(--rp-color-primary))] p-1">
                <span className="grid size-full place-items-center rounded-full bg-surface font-mono text-sm font-bold text-text-primary">{wallet.shortAddress.slice(0, 2)}</span>
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={wallet.supportedChain ? "success" : "warning"}>{wallet.networkName}</Badge>
                  <Badge tone="primary">Wallet session</Badge>
                </div>
                <div className="mt-2">{wallet.fullAddress ? <AddressCopy value={wallet.fullAddress} /> : null}</div>
                <p className="mt-1 text-[0.6875rem] text-text-secondary">Balance {wallet.formattedEthBalance}</p>
              </div>
              <div className="min-w-0 sm:text-right">
                <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-text-muted">Supported networks</p>
                <p className="mt-1 text-[0.75rem] text-text-secondary">{supportedNetworks.map((network) => network.name).join(" · ")}</p>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" className="w-full" onClick={() => void wallet.refetchBalance()}>Refresh balance</Button>
            <Button variant="danger" className="w-full" loading={wallet.disconnecting} onClick={() => void wallet.disconnect()}>Disconnect</Button>
          </div>
          {wallet.error ? <p className="text-[0.625rem] leading-5 text-danger" role="alert">{wallet.error}</p> : null}
          <p className="text-[0.625rem] leading-5 text-text-muted">Disconnecting removes only the dapp connection state. It does not alter the wallet application itself.</p>
        </div>
      )}
    </Modal>
  );
}
