"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AddressCopy, Badge, Button, Card } from "@/components/ui";
import { formatAccountDate } from "../format";
import type { AccountIdentity } from "../types";

export function ProfileHero({ identity }: { identity: AccountIdentity }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>();
  const [feedback, setFeedback] = useState("");

  function updateAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setFeedback("Choose an image file."); return; }
    if (file.size > 2 * 1024 * 1024) { setFeedback("Avatar images must be 2MB or smaller."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setAvatarUrl(reader.result);
      setFeedback("Avatar preview updated locally. No profile backend is connected.");
    };
    reader.readAsDataURL(file);
  }

  return (
    <Card className="min-w-0 overflow-hidden rounded-[1.1rem] p-0" data-testid="profile-hero">
      <div className="h-20 bg-[radial-gradient(circle_at_14%_20%,rgba(236,69,79,0.25),transparent_28%),radial-gradient(circle_at_86%_10%,rgba(236,69,79,0.14),transparent_20%),linear-gradient(180deg,#111215,#0d0e10)]" />
      <div className="-mt-10 grid min-w-0 gap-4 px-4 pb-4 sm:px-5 sm:pb-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="flex min-w-0 items-start gap-4">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt="Profile avatar preview" className="size-[4.75rem] shrink-0 rounded-full border border-border bg-background-raised object-cover shadow-[0_14px_28px_rgba(0,0,0,0.3)]" />
          ) : (
            <div className="grid size-[4.75rem] shrink-0 place-items-center rounded-full border border-white/10 bg-[conic-gradient(var(--rp-color-primary),var(--rp-color-secondary),var(--rp-color-primary-strong),var(--rp-color-primary))] p-1 shadow-[0_14px_28px_rgba(0,0,0,0.3)]">
              <span className="grid size-full place-items-center rounded-full bg-surface text-lg font-bold text-text-primary">{identity.avatarLabel}</span>
            </div>
          )}
          <div className="min-w-0 flex-1 pt-11">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h1 className="truncate text-[1.28rem] font-semibold tracking-[-0.04em] text-text-primary sm:text-[1.55rem]">{identity.displayName}</h1>
              <Badge tone="success">Wallet connected</Badge>
              <Badge tone="primary">{identity.networkLabel}</Badge>
            </div>
            <div className="mt-1.5"><AddressCopy value={identity.address} /></div>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[0.6875rem] text-text-muted">
              <span className="rounded-full border border-border bg-background-raised px-2.5 py-1">Joined {formatAccountDate(identity.joinedAtIso)}</span>
              <span className="rounded-full border border-border bg-background-raised px-2.5 py-1">Profile preview</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <input ref={fileRef} className="sr-only" type="file" accept="image/*" onChange={updateAvatar} />
          <Button variant="secondary" size="compact" onClick={() => fileRef.current?.click()}>Edit avatar</Button>
          <Button variant="ghost" size="compact" disabled>Customize profile</Button>
        </div>
      </div>
      {feedback ? <p className="border-t border-border px-4 py-2.5 font-mono text-[0.625rem] text-text-muted" role="status">{feedback}</p> : null}
    </Card>
  );
}
