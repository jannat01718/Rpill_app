"use client";

import { useState, type ReactNode } from "react";
import { shortenAddress } from "@/lib/address";
import { cn } from "@/lib/cn";

async function writeClipboard(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

const addressChipClass =
  "inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-[0.5rem] border border-border bg-white/[0.018] px-2 font-mono text-[0.625rem] leading-none text-text-secondary shadow-[inset_0_1px_0_rgba(255,255,255,0.025)]";

function AddressValue({ value, prefix, action }: { value: string; prefix?: string; action?: ReactNode }) {
  return (
    <>
      {prefix ? <span className="shrink-0 text-text-muted">{prefix}</span> : null}
      <span className="truncate tabular-nums">{shortenAddress(value)}</span>
      {action}
    </>
  );
}

export function AddressText({ value, className, prefix }: { value: string; className?: string; prefix?: string }) {
  return (
    <span className={cn(addressChipClass, className)} title={value}>
      <AddressValue value={value} prefix={prefix} />
    </span>
  );
}

export function AddressCopy({ value, className, prefix }: { value: string; className?: string; prefix?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      title={`${value} · tap to copy`}
      aria-label={`Copy address ${value}`}
      onClick={async () => {
        try {
          await writeClipboard(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1400);
        } catch {
          setCopied(false);
        }
      }}
      className={cn(
        addressChipClass,
        "transition-[border-color,background,color] hover:border-border-strong hover:bg-white/[0.035] hover:text-text-primary focus-visible:ring-2 focus-visible:ring-primary/40",
        className,
      )}
    >
      <AddressValue
        value={value}
        prefix={prefix}
        action={
          <span
            className="grid size-5 shrink-0 place-items-center rounded-[0.375rem] border border-border-strong bg-white/[0.025] text-[0.625rem] text-text-muted"
            aria-hidden="true"
          >
            {copied ? (
              <span className="font-sans text-[0.6875rem] leading-none text-success">✓</span>
            ) : (
              <svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="5" width="7" height="7" rx="1.4" />
                <path d="M3.5 10.5H3A1.5 1.5 0 0 1 1.5 9V3A1.5 1.5 0 0 1 3 1.5h6A1.5 1.5 0 0 1 10.5 3v.5" />
              </svg>
            )}
          </span>
        }
      />
    </button>
  );
}
