"use client";

import { useState } from "react";
import { WalletIcon } from "@/components/icons/AppIcons";
import { Button } from "@/components/ui";
import { useRpillWallet } from "../hooks/useRpillWallet";
import { WalletModal } from "./WalletModal";

export function WalletButton({ fullWidth = false }: { fullWidth?: boolean }) {
  const [open, setOpen] = useState(false);
  const wallet = useRpillWallet();

  return (
    <>
      <Button
        variant="secondary"
        size="standard"
        leadingIcon={<span className="grid size-7 shrink-0 place-items-center rounded-full border border-primary/25 bg-gradient-to-br from-primary/12 to-white/[0.025] text-secondary"><WalletIcon size={15} /></span>}
        className={fullWidth ? "w-full max-w-none justify-center" : "max-w-44 sm:max-w-none"}
        onClick={() => setOpen(true)}
        data-testid="wallet-button"
      >
        <span className="truncate">{wallet.connected ? wallet.shortAddress : "Connect wallet"}</span>
      </Button>
      <WalletModal open={open} onOpenChange={setOpen} />
    </>
  );
}
