"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { CloseIcon } from "@/components/icons/AppIcons";
import { IconButton } from "@/components/ui";
import { WalletButton } from "@/features/wallet";
import { navigationItems } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { NavIcon } from "./NavIcon";
import { RpillBrand } from "./RpillBrand";

export interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  isAdmin?: boolean;
}

function focusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(",");
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter((element) => !element.hasAttribute("hidden"));
}

export function MobileDrawer({ open, onClose, isAdmin = false }: MobileDrawerProps) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => closeButtonRef.current?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const items = focusableElements(dialogRef.current);
      if (!items.length) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      const target = previousFocusRef.current;
      previousFocusRef.current = null;
      requestAnimationFrame(() => target?.focus());
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="presentation">
      <button type="button" className="absolute inset-0 bg-black/75 backdrop-blur-sm" aria-label="Close navigation" onClick={onClose} />
      <aside
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className="absolute inset-y-0 left-0 flex w-[min(19rem,88vw)] flex-col border-r border-border bg-[linear-gradient(180deg,#101114,#090a0c)] shadow-[var(--rp-shadow-raised)]"
      >
        <div className="flex min-h-16 items-center justify-between gap-3 border-b border-border px-4">
          <RpillBrand />
          <IconButton ref={closeButtonRef} label="Close navigation" icon={<CloseIcon />} onClick={onClose} />
        </div>
        <nav className="min-h-0 flex-1 overflow-y-auto p-3" aria-label="Mobile primary navigation">
          <div className="space-y-1">
            {navigationItems.filter((item) => !item.adminOnly || isAdmin).map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={onClose}
                  className={cn(
                    "relative flex min-h-11 min-w-0 items-center gap-3 rounded-[0.5625rem] border px-3 text-[0.8125rem] font-medium",
                    active ? "border-primary/20 bg-primary/10 text-secondary" : "border-transparent text-text-muted hover:bg-white/[0.04] hover:text-text-primary",
                  )}
                >
                  <NavIcon name={item.icon} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
          <div className="mt-6 border-t border-border pt-4">
            <WalletButton fullWidth />
          </div>
        </nav>
      </aside>
    </div>
  );
}
