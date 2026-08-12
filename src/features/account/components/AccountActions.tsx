"use client";

import { useState } from "react";
import { Button, Card, Input, Modal } from "@/components/ui";
import { decimalToRaw } from "@/features/execution";
import { useRpillWallet } from "@/features/wallet";
import type { AccountIdentity } from "../types";

export function AccountActions({ identity }: { identity: AccountIdentity }) {
  const [feedback, setFeedback] = useState("");
  const [action, setAction] = useState<"send" | "deposit" | null>(null);
  const [recipient,setRecipient]=useState("");
  const [amount,setAmount]=useState("");
  const [sending,setSending]=useState(false);
  const wallet=useRpillWallet();

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(identity.address);
      setFeedback("Wallet address copied");
    } catch {
      setFeedback("Clipboard access is unavailable in this preview.");
    }
  }

  async function sendEth(){if(!wallet.address)throw new Error("Wallet is disconnected.");if(!/^0x[0-9a-fA-F]{40}$/.test(recipient))return setFeedback("Enter a valid EVM recipient address.");let value:string;try{value=`0x${BigInt(decimalToRaw(amount,18)).toString(16)}`;}catch{return setFeedback("Enter a valid ETH amount.");}if(value==="0x0")return setFeedback("Amount must be greater than zero.");setSending(true);setFeedback("");try{const hash=await (await wallet.getProvider()).request({method:"eth_sendTransaction",params:[{from:wallet.address,to:recipient,value}]});setFeedback(typeof hash==="string"?`ETH transfer submitted: ${hash}`:"ETH transfer submitted.");setAction(null);}catch(error){setFeedback(error instanceof Error?error.message:"ETH transfer failed.");}finally{setSending(false);}}

  return (
    <Card className="min-w-0 p-4 sm:p-5" data-testid="account-actions">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-[1rem] font-semibold text-text-primary">Quick actions</h2>
          <p className="mt-1 text-[0.75rem] leading-5 text-text-secondary">Copy the deposit address or request a native ETH transfer from the connected wallet.</p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Button size="compact" variant="secondary" onClick={() => void copyAddress()}>Copy address</Button>
          <Button size="compact" variant="secondary" onClick={() => setAction("send")}>Send</Button>
          <Button size="compact" variant="secondary" onClick={() => setAction("deposit")}>Deposit</Button>
        </div>
      </div>
      {feedback ? <p className="mt-3 text-xs text-text-secondary" role="status">{feedback}</p> : null}

      <Modal
        open={action !== null}
        onOpenChange={(open) => { if (!open) setAction(null); }}
        title={action === "send" ? "Send asset" : "Deposit asset"}
        description={action==="send"?"The connected wallet will ask you to review and approve this native ETH transfer.":"Send only native ETH for the currently connected EVM network to this address."}
      >
        <div className="space-y-3">
          {action==="send"?<><Input label="Recipient" placeholder="0x…" value={recipient} onChange={event=>setRecipient(event.target.value.trim())}/><Input label="Amount" placeholder="0.00" inputMode="decimal" value={amount} suffix="ETH" onChange={event=>setAmount(event.target.value)}/><Button className="w-full" loading={sending} onClick={()=>void sendEth()}>Review in wallet</Button></>:<><Input label="Deposit address" value={identity.address} readOnly/><Button className="w-full" onClick={()=>void copyAddress()}>Copy deposit address</Button></>}
        </div>
      </Modal>
    </Card>
  );
}
