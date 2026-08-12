"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletButton } from "@/features/wallet";
import { navigationItems } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { NavIcon } from "./NavIcon";
import { RpillBrand } from "./RpillBrand";

export interface DesktopSidebarProps {
  isAdmin?: boolean;
}

const groupLabels = {
  workspace: "Workspace",
  account: "Account",
  operations: "Operations",
} as const;

export function DesktopSidebar({ isAdmin = false }: DesktopSidebarProps) {
  const pathname = usePathname();
  const groups = ["workspace", "account", "operations"] as const;

  return (
    <aside className="hidden min-h-dvh border-r border-border bg-background-raised lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[var(--rp-sidebar-width)] lg:flex-col lg:shadow-[12px_0_48px_rgba(0,0,0,0.18)]">
      <div className="flex min-h-[var(--rp-header-min-height)] items-center border-b border-border px-5">
        <RpillBrand />
      </div>
      <nav aria-label="Primary navigation" className="min-h-0 flex-1 overflow-y-auto px-3 pb-2 pt-4">
        {groups.map((group) => {
          const items = navigationItems.filter((item) => item.group === group && (!item.adminOnly || isAdmin));
          if (items.length === 0) return null;
          return (
            <section key={group} className="mb-6 last:mb-0">
              <h2 className="px-2 pb-2 font-mono text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-text-muted">{groupLabels[group]}</h2>
              <div className="space-y-1">
                {items.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex min-h-10 min-w-0 items-center gap-3 rounded-[0.5625rem] border px-3 text-[0.8125rem] font-medium transition-all",
                        active
                          ? "border-primary/15 bg-gradient-to-r from-primary/12 to-white/[0.03] text-text-primary before:absolute before:-left-px before:inset-y-2.5 before:w-0.5 before:rounded-full before:bg-secondary before:shadow-[0_0_12px_rgba(236,69,79,0.52)]"
                          : "border-transparent text-text-muted hover:translate-x-px hover:bg-white/[0.04] hover:text-text-primary",
                      )}
                    >
                      <span className="shrink-0"><NavIcon name={item.icon} /></span>
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
        <div className="mt-5 border-t border-border pt-4">
          <WalletButton fullWidth />
          <p className="mt-2 text-center font-mono text-[0.625rem] uppercase tracking-[0.08em] text-text-muted">Secure wallet access</p>
        </div>
      </nav>
    </aside>
  );
}
