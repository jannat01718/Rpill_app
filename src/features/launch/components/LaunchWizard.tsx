"use client";

import { useMemo, useState } from "react";
import { Button, Card } from "@/components/ui";
import { getRpillChainByNetworkId } from "@/config/chains";
import { NetworkMismatchBanner, useRpillWallet } from "@/features/wallet";
import { calculateLaunchAllocation } from "@/domain/launchAllocation";
import {
  validateLaunchConfiguration,
  validateLaunchDetails,
  validateLaunchReview,
  type ValidationErrors,
  type LaunchConfigInput,
  type LaunchDetailsInput,
} from "@/domain/launchValidation";
import type { TokenFactoryAdapter } from "../adapters/TokenFactoryAdapter";
import { HttpTokenFactoryAdapter } from "../adapters/HttpTokenFactoryAdapter";
import type { LaunchConfiguration, LaunchConfirmations, LaunchDetails, LaunchStep, LaunchWalletSnapshot, TokenLaunchResult } from "../types";
import { TokenDetailsStep } from "./TokenDetailsStep";
import { LaunchConfigurationStep } from "./LaunchConfigurationStep";
import { LaunchReviewStep } from "./LaunchReviewStep";
import { LaunchSuccess } from "./LaunchSuccess";
import { LaunchModeSelector } from "./LaunchModeSelector";
import { LaunchAllocationSummary } from "./LaunchAllocationSummary";
import { formatLaunchPercent } from "../format";

const initialDetails: LaunchDetails = {
  artwork: null,
  name: "",
  ticker: "",
  description: "",
  networkId: "sepolia",
  website: "",
  xUrl: "",
  telegramUrl: "",
};

const initialConfiguration: LaunchConfiguration = {
  mode: "fair",
  creatorAllocationPercent: 0,
  creatorFeePercent: 0,
  initialPurchaseEth: 0,
  maxWalletProtection: false,
};

const initialConfirmations: LaunchConfirmations = { supplyImmutable: false, launchImmutable: false };

export function LaunchWizard({
  walletOverride,
  adapter,
}: {
  walletOverride?: LaunchWalletSnapshot;
  adapter?: TokenFactoryAdapter;
}) {
  const liveWallet = useRpillWallet();
  const wallet: LaunchWalletSnapshot = walletOverride ?? {
    connected: liveWallet.connected,
    address: liveWallet.address,
    ethBalance: liveWallet.connected && liveWallet.supportedChain ? liveWallet.ethBalance : 0,
    // Gas is estimated by the connected wallet at submission time.
    estimatedGasEth: 0,
  };
  const [step, setStep] = useState<LaunchStep>(1);
  const [details, setDetails] = useState(initialDetails);
  const [configuration, setConfiguration] = useState(initialConfiguration);
  const [confirmations, setConfirmations] = useState(initialConfirmations);
  const [detailsErrors, setDetailsErrors] = useState<ValidationErrors<keyof LaunchDetailsInput>>({});
  const [configurationErrors, setConfigurationErrors] = useState<ValidationErrors<keyof LaunchConfigInput>>({});
  const [reviewErrors, setReviewErrors] = useState<ValidationErrors<"confirmations" | "wallet" | "balance">>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<TokenLaunchResult | null>(null);
  const [createdTickers, setCreatedTickers] = useState<ReadonlySet<string>>(new Set());
  const [summaryOpen, setSummaryOpen] = useState(false);

  const unavailableTickers = useMemo(() => new Set(createdTickers), [createdTickers]);

  const allocation = useMemo(
    () => calculateLaunchAllocation(configuration.mode, configuration.creatorAllocationPercent),
    [configuration.mode, configuration.creatorAllocationPercent],
  );

  const maximumInitialPurchaseEth = 0;

  function goToStep2() {
    const errors = validateLaunchDetails({
      artwork: details.artwork,
      name: details.name,
      ticker: details.ticker,
      description: details.description,
      networkId: details.networkId,
      website: details.website,
      xUrl: details.xUrl,
      telegramUrl: details.telegramUrl,
    }, unavailableTickers);
    setDetailsErrors(errors);
    if (Object.keys(errors).length === 0) setStep(2);
  }

  function goToStep3() {
    const errors = validateLaunchConfiguration({ ...configuration, maximumInitialPurchaseEth });
    setConfigurationErrors(errors);
    if (Object.keys(errors).length === 0) setStep(3);
  }

  const networkMismatch = !walletOverride && liveWallet.isNetworkMismatch(details.networkId);
  const targetNetwork = getRpillChainByNetworkId(details.networkId);

  async function createToken() {
    if (networkMismatch) {
      setReviewErrors((current) => ({ ...current, wallet: `Switch the connected wallet to ${targetNetwork.name} before continuing.` }));
      return;
    }
    const errors = validateLaunchReview({
      supplyImmutableConfirmed: confirmations.supplyImmutable,
      launchImmutableConfirmed: confirmations.launchImmutable,
      walletConnected: wallet.connected,
      walletEthBalance: wallet.ethBalance,
      estimatedGasEth: wallet.estimatedGasEth,
      initialPurchaseEth: configuration.initialPurchaseEth,
      mode: configuration.mode,
    });
    setReviewErrors(errors);
    if (Object.keys(errors).length > 0 || !details.artwork) return;

    setSubmitting(true);
    try {
      const effectiveAdapter = adapter ?? (liveWallet.address
        ? new HttpTokenFactoryAdapter(await liveWallet.getProvider(), liveWallet.address)
        : null);
      if (!effectiveAdapter) {
        setReviewErrors((current) => ({ ...current, wallet: "Connect and authenticate a supported wallet before creating a token." }));
        return;
      }
      const uploadedArtwork = !adapter && effectiveAdapter instanceof HttpTokenFactoryAdapter
        ? await effectiveAdapter.uploadArtwork(details.artwork.file, targetNetwork.chainId)
        : null;
      const nextResult = await effectiveAdapter.createToken({
        details: {
          name: details.name.trim(),
          ticker: details.ticker,
          description: details.description.trim(),
          networkId: details.networkId,
          website: details.website.trim(),
          xUrl: details.xUrl.trim(),
          telegramUrl: details.telegramUrl.trim(),
          artwork: {
            name: details.artwork.name,
            type: details.artwork.type,
            size: details.artwork.size,
            width: details.artwork.width,
            height: details.artwork.height,
            ...(uploadedArtwork ? { objectKey: uploadedArtwork.objectKey, type: uploadedArtwork.contentType, size: uploadedArtwork.size, width: uploadedArtwork.width, height: uploadedArtwork.height } : {}),
          },
        },
        configuration,
        allocation,
        confirmations,
      });
      setCreatedTickers((current) => new Set([...current, details.ticker]));
      setResult(nextResult);
    } catch (error) {
      setReviewErrors((current) => ({ ...current, wallet: error instanceof Error ? error.message : "Token creation could not be completed." }));
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    if (details.artwork?.previewUrl) URL.revokeObjectURL(details.artwork.previewUrl);
    setStep(1);
    setDetails(initialDetails);
    setConfiguration(initialConfiguration);
    setConfirmations(initialConfirmations);
    setDetailsErrors({});
    setConfigurationErrors({});
    setReviewErrors({});
    setSummaryOpen(false);
    setResult(null);
  }

  if (result) return <LaunchSuccess result={result} onCreateAnother={reset} />;

  const stepCopy = step === 1
    ? { eyebrow: "STEP 1", title: "Token details", description: "Add the public information people will use to identify your token." }
    : step === 2
      ? { eyebrow: "STEP 2", title: "Launch configuration", description: "Set the launch economics and optional creator protections." }
      : { eyebrow: "STEP 3", title: "Review launch", description: "Verify the final token details, allocation and wallet requirements." };

  function updateLaunchMode(mode: LaunchConfiguration["mode"]) {
    setConfiguration((current) => ({
      ...current,
      mode,
      creatorAllocationPercent: mode === "fair" ? 0 : current.creatorAllocationPercent,
      creatorFeePercent: mode === "fair" ? 0 : current.creatorFeePercent,
      maxWalletProtection: mode === "creator" ? current.maxWalletProtection : false,
    }));
  }

  return (
    <div className="grid min-w-0 gap-5">
      <section className="min-w-0 rounded-[1.5rem] border border-border bg-[linear-gradient(180deg,var(--rp-color-surface),var(--rp-color-background-raised))] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.025),0_20px_50px_rgba(0,0,0,0.18)] sm:p-6">
        <p className="font-mono text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-secondary">Launch model</p>
        <h2 className="mt-4 text-[1.2rem] font-semibold tracking-[-0.025em] text-text-primary sm:text-[1.35rem]">Choose how this token launches</h2>
        <p className="mt-4 text-[0.75rem] leading-6 text-text-muted">
          {configuration.mode === "fair" ? "No creator allocation or creator trading fee is applied." : "Creator allocation, vesting and creator trading fee controls are enabled."}
        </p>
        <div className="mt-5">
          <LaunchModeSelector value={configuration.mode} onChange={updateLaunchMode} />
        </div>
      </section>

      <section className="min-w-0 overflow-hidden rounded-[1.5rem] border border-border bg-[linear-gradient(180deg,var(--rp-color-surface),var(--rp-color-background-raised))] shadow-[inset_0_1px_0_rgba(255,255,255,0.025),0_20px_50px_rgba(0,0,0,0.18)]">
        <div className="p-5 sm:p-7">
          <div className="border-b border-white/[0.08] pb-5">
            <p className="font-mono text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-secondary">{stepCopy.eyebrow}</p>
            <h2 className="mt-4 text-[1.45rem] font-semibold tracking-[-0.035em] text-text-primary sm:text-[1.7rem]">{stepCopy.title}</h2>
            <p className="mt-3 max-w-2xl text-[0.75rem] leading-6 text-text-muted">{stepCopy.description}</p>
            {step === 1 ? (
              <span className="mt-4 inline-flex min-h-8 items-center rounded-full border border-primary/20 bg-primary/10 px-3 font-mono text-[0.625rem] text-secondary">Required fields</span>
            ) : null}
          </div>

          <div className="pt-6">
            {step === 1 ? <TokenDetailsStep value={details} errors={detailsErrors} onChange={setDetails} /> : null}
            {step === 2 ? (
              <LaunchConfigurationStep
                value={configuration}
                allocation={allocation}
                maximumInitialPurchaseEth={maximumInitialPurchaseEth}
                errors={configurationErrors}
                onChange={setConfiguration}
              />
            ) : null}
            {step === 3 ? (
              <LaunchReviewStep
                details={details}
                configuration={configuration}
                allocation={allocation}
                confirmations={confirmations}
                wallet={wallet}
                errors={reviewErrors}
                onConfirmationsChange={setConfirmations}
              />
            ) : null}
          </div>
        </div>

        <div className="flex min-w-0 items-center justify-end gap-2 border-t border-white/[0.08] bg-black/10 px-5 py-4 sm:px-7">
          {step > 1 ? <Button variant="ghost" onClick={() => setStep((current) => Math.max(1, current - 1) as LaunchStep)}>Back</Button> : null}
          {step === 1 ? (
            <Button className="min-w-[12rem] border-primary/80 bg-gradient-to-b from-secondary to-primary text-white shadow-[0_10px_30px_rgba(236,69,79,0.18)] hover:to-primary-strong" trailingIcon={<span aria-hidden="true" className="text-lg">→</span>} onClick={goToStep2}>Continue</Button>
          ) : null}
          {step === 2 ? <Button className="min-w-[12rem]" onClick={goToStep3}>Review launch</Button> : null}
          {step === 3 ? (
            !wallet.connected && !walletOverride ? (
              <Button className="min-w-[12rem]" loading={liveWallet.connecting} onClick={() => void liveWallet.connect()}>Connect Wallet</Button>
            ) : networkMismatch ? (
              <Button className="min-w-[12rem]" loading={liveWallet.switchingNetwork} onClick={() => void liveWallet.switchNetwork(details.networkId)}>Switch to {targetNetwork.name}</Button>
            ) : (
              <Button className="min-w-[12rem]" loading={submitting} onClick={() => void createToken()}>Create token</Button>
            )
          ) : null}
        </div>
      </section>

      <section className="flex min-w-0 items-center justify-between gap-4 rounded-[1.35rem] border border-border bg-[linear-gradient(180deg,var(--rp-color-surface),var(--rp-color-background-raised))] px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <p className="font-mono text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-secondary">Launch summary</p>
          <h3 className="mt-3 text-[1.05rem] font-semibold text-text-primary">{configuration.mode === "fair" ? "Fair Launch" : "Creator Launch"}</h3>
          <p className="mt-1 truncate font-mono text-[0.625rem] text-text-muted">
            ${details.ticker || "TOKEN"} · {formatLaunchPercent(allocation.curveAllocationPercent)} curve · {formatLaunchPercent(allocation.dexLiquidityAllocationPercent)} liquidity
          </p>
        </div>
        <button
          type="button"
          className="grid size-14 shrink-0 place-items-center rounded-[1rem] border border-[#ff6571]/20 bg-[linear-gradient(145deg,rgba(255,101,113,0.12),rgba(15,16,18,0.9))] text-2xl text-text-primary transition-colors hover:border-primary/40 hover:bg-primary/10"
          aria-label={summaryOpen ? "Hide launch summary details" : "View launch summary details"}
          aria-expanded={summaryOpen}
          aria-controls="launch-summary-details"
          onClick={() => setSummaryOpen((open) => !open)}
        >
          <span aria-hidden="true">{summaryOpen ? "−" : "+"}</span>
        </button>
      </section>

      {summaryOpen ? (
        <div id="launch-summary-details" className="min-w-0">
          <LaunchAllocationSummary allocation={allocation} />
        </div>
      ) : null}

      {step === 3 && !walletOverride ? <NetworkMismatchBanner targetNetworkId={details.networkId} /> : null}
      {liveWallet.error && !walletOverride ? <p className="text-center text-[0.625rem] leading-5 text-danger" role="alert">{liveWallet.error}</p> : null}
    </div>
  );
}
