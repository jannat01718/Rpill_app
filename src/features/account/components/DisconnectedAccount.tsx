import { Button, Card } from "@/components/ui";

export function DisconnectedAccount({ onConnect, connecting = false, error }: { onConnect: () => void; connecting?: boolean; error?: string | null }) {
  return (
    <Card className="mx-auto max-w-2xl min-w-0 overflow-hidden rounded-[1rem] p-0 text-center" data-testid="account-disconnected">
      <div className="bg-[radial-gradient(circle_at_18%_20%,rgba(236,69,79,0.22),transparent_24%),linear-gradient(180deg,#111215,#0d0e10)] px-5 py-8 sm:px-8">
        <div className="mx-auto grid size-16 place-items-center rounded-full border border-white/10 bg-background-raised text-xl font-bold text-primary shadow-[0_14px_28px_rgba(0,0,0,0.3)]">R</div>
        <h2 className="mt-4 text-xl font-bold text-text-primary">Connect wallet to view your account</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-text-secondary">Rpill now reads the connected injected EVM wallet address, active chain and native ETH balance. Portfolio ownership, created-token history and vesting require indexed account data.</p>
        {error ? <p className="mx-auto mt-3 max-w-xl text-xs leading-5 text-danger" role="alert">{error}</p> : null}
        <Button className="mt-5" loading={connecting} onClick={onConnect}>Connect wallet</Button>
      </div>
    </Card>
  );
}
