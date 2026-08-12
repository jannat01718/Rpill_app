"use client";

import { useEffect, useMemo, useState } from "react";
import { decodeFunctionResult, encodeFunctionData, formatUnits } from "viem";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { getRpillChainByNetworkId } from "@/config/chains";
import { HttpWalletExecutionAdapter, decimalToRaw, ensureBackendWalletSession } from "@/features/execution";
import { NetworkMismatchBanner, useRpillWallet } from "@/features/wallet";
import { formatTradeNumber } from "../format";
import { useTradeQuote } from "../hooks/useTradeQuote";
import type { TradePanelContext, TradeSide, TradeWalletSnapshot } from "../types";
import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import { AdvancedTradeDetails } from "./AdvancedTradeDetails";
import { MevProtectionToggle } from "./MevProtectionToggle";
import { QuickAmountButtons } from "./QuickAmountButtons";
import { TradeAmountField } from "./TradeAmountField";
import { TradeQuoteSummary } from "./TradeQuoteSummary";
import { TradeReviewModal } from "./TradeReviewModal";
import { TradeSideTabs } from "./TradeSideTabs";
import { TradeSubmitButton } from "./TradeSubmitButton";

function toInputString(value: number) {
  if (!Number.isFinite(value) || value <= 0) return "";
  return String(Number(value.toPrecision(12)));
}

export function TradePanel({ context, initialSide = "buy" }: { context: TradePanelContext; initialSide?: TradeSide }) {
  const [side, setSide] = useState<TradeSide>(initialSide);
  const [amount, setAmount] = useState("");
  const [mevEnabled, setMevEnabled] = useState(true);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [executionMessage, setExecutionMessage] = useState<string | null>(null);
  const liveWallet = useRpillWallet();
  const [indexedWallet,setIndexedWallet]=useState({tokenBalance:0,eligibleTradesToday:0});
  const wallet = useMemo<TradeWalletSnapshot>(() => ({
    ...context.wallet,
    connected: liveWallet.connected,
    ethBalance: liveWallet.connected && liveWallet.supportedChain ? liveWallet.ethBalance : 0,
    tokenBalance:indexedWallet.tokenBalance,
    curvePurchasedTokenBalance:indexedWallet.tokenBalance,
    eligibleTradesToday:indexedWallet.eligibleTradesToday,
  }), [context.wallet, indexedWallet, liveWallet.connected, liveWallet.ethBalance, liveWallet.supportedChain]);

  useEffect(()=>{let cancelled=false;setIndexedWallet({tokenBalance:0,eligibleTradesToday:0});if(!liveWallet.address||!liveWallet.chainId||!liveWallet.connected)return;void(async()=>{try{const provider=await liveWallet.getProvider();await ensureBackendWalletSession(provider,liveWallet.address!,liveWallet.chainId!);const data=encodeFunctionData({abi:[{type:"function",name:"balanceOf",stateMutability:"view",inputs:[{name:"account",type:"address"}],outputs:[{name:"",type:"uint256"}]}],functionName:"balanceOf",args:[liveWallet.address!]});const [raw,rewards]=await Promise.all([provider.request({method:"eth_call",params:[{to:context.token.contractAddress,data},"latest"]}),rpillApiFetch<{points:{eligibleTradesToday:number}}>("/api/v1/rewards/snapshot")]);if(typeof raw!=="string"||!raw.startsWith("0x"))throw new Error("Token balance RPC response is invalid.");const balance=decodeFunctionResult({abi:[{type:"function",name:"balanceOf",stateMutability:"view",inputs:[{name:"account",type:"address"}],outputs:[{name:"",type:"uint256"}]}],functionName:"balanceOf",data:raw as `0x${string}`}) as bigint;if(!cancelled)setIndexedWallet({tokenBalance:Number(formatUnits(balance,18)),eligibleTradesToday:rewards.points.eligibleTradesToday});}catch{if(!cancelled)setIndexedWallet({tokenBalance:0,eligibleTradesToday:0});}})();return()=>{cancelled=true;};},[context.token.contractAddress,liveWallet.address,liveWallet.chainId,liveWallet.connected,liveWallet.getProvider]);

  useEffect(() => {
    setSide(initialSide);
    setAmount("");
    setReviewOpen(false);
    setExecutionMessage(null);
  }, [initialSide]);

  const quoteView = useTradeQuote(context, side, amount, wallet);
  const migrated = context.tradingToken.migratedToDex;
  const symbol = context.tradingToken.symbol;
  const inputAsset = side === "buy" ? "ETH" : symbol;
  const availableBalance = side === "buy" ? wallet.ethBalance : wallet.curvePurchasedTokenBalance;
  const balanceText = `${formatTradeNumber(availableBalance)} ${inputAsset}`;
  const targetNetwork = getRpillChainByNetworkId(context.token.market.networkId);
  const networkMismatch = liveWallet.isNetworkMismatch(context.token.market.networkId);

  function changeSide(next: TradeSide) {
    setSide(next);
    setAmount("");
    setReviewOpen(false);
  }

  async function executeTrade() {
    if (!liveWallet.address) { setExecutionMessage("Connect a wallet before submitting the trade."); return; }
    setExecuting(true); setExecutionMessage(null);
    try {
      const provider = await liveWallet.getProvider();
      const adapter = new HttpWalletExecutionAdapter(provider, liveWallet.address);
      const result = await adapter.executeTrade({ chainId: targetNetwork.chainId, symbol, side, amountRaw: decimalToRaw(amount, 18), slippageBps: 100 });
      setExecutionMessage(result.transactionHash ? `Transaction submitted: ${result.transactionHash}` : "Transaction submitted for confirmation.");
    } catch (error) {
      setExecutionMessage(error instanceof Error ? error.message : "Trade execution failed.");
    } finally { setExecuting(false); }
  }

  function selectQuickValue(value: string) {
    if (side === "buy") {
      const selected = value === "Max"
        ? Math.min(wallet.ethBalance, quoteView.quote?.maximumInput ?? wallet.ethBalance)
        : Number(value);
      setAmount(toInputString(selected));
      return;
    }

    const fraction = value === "Max" ? 1 : Number(value.replace("%", "")) / 100;
    setAmount(toInputString(wallet.curvePurchasedTokenBalance * fraction));
  }


  return (
    <Card id="trade-panel" data-testid="trade-panel" className="min-w-0 w-full max-w-xl self-start overflow-hidden xl:max-w-none">
      <CardHeader className="border-b border-border pb-3">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="rp-eyebrow">Bonding curve</p>
            <CardTitle className="mt-2 text-[1rem] tracking-[-0.02em]">Trade ${symbol}</CardTitle>
          </div>
          <span className="shrink-0 rounded-full border border-border bg-white/[0.025] px-2.5 py-1 font-mono text-[0.625rem] font-semibold text-text-secondary">
            1% tolerance
          </span>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid min-w-0 gap-3.5">
          <TradeSideTabs value={side} onChange={changeSide} />

          <NetworkMismatchBanner targetNetworkId={context.token.market.networkId} />

          {migrated ? (
            <div role="status" className="rounded-[0.625rem] border border-warning/30 bg-warning/10 p-3 text-[0.6875rem] leading-5 text-text-secondary">
              This token has migrated to DEX liquidity. Bonding-curve trading is closed, and no production DEX router is configured in this rebuild stage.
            </div>
          ) : null}

          <TradeAmountField
            side={side}
            value={amount}
            asset={inputAsset}
            balanceText={balanceText}
            error={quoteView.error}
            disabled={migrated}
            onChange={setAmount}
          />

          <QuickAmountButtons side={side} disabled={migrated} onSelect={selectQuickValue} />
          <TradeQuoteSummary side={side} symbol={symbol} quoteView={quoteView} />
          <AdvancedTradeDetails
            side={side}
            symbol={symbol}
            quoteView={quoteView}
            hasAttributedReferrer={wallet.hasAttributedReferrer}
          />
          <MevProtectionToggle checked={mevEnabled} onChange={setMevEnabled} />
          <TradeSubmitButton
            side={side}
            walletConnected={wallet.connected}
            migratedToDex={migrated}
            networkMismatch={networkMismatch}
            targetNetworkName={targetNetwork.name}
            canReview={quoteView.canReview && !networkMismatch}
            hasAmount={quoteView.inputAmount > 0}
            onConnect={() => void liveWallet.connect()}
            onSwitchNetwork={() => void liveWallet.switchNetwork(context.token.market.networkId)}
            onReview={() => setReviewOpen(true)}
          />

          {liveWallet.error ? <p className="text-[0.625rem] leading-5 text-danger" role="alert">{liveWallet.error}</p> : null}
          <p className="text-[0.625rem] leading-5 text-text-muted">
            Wallet transaction submission is wired through the production execution-intent API. The trusted contract module must supply the verified address, ABI and call mapping; otherwise execution fails closed. Token holdings remain adapter-backed until indexed balances are available.
          </p>
        </div>
      </CardContent>

      <TradeReviewModal
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        side={side}
        symbol={symbol}
        quoteView={quoteView}
        mevEnabled={mevEnabled}
        executing={executing}
        executionMessage={executionMessage}
        onExecute={() => void executeTrade()}
      />
    </Card>
  );
}
