"use client";

import { usePathname, useRouter } from "next/navigation";
import { BellIcon, MenuIcon, SearchIcon } from "@/components/icons/AppIcons";
import { IconButton } from "@/components/ui";
import { navigationItems } from "@/config/navigation";
import { NetworkSelect, WalletButton } from "@/features/wallet";

export interface AppHeaderProps {
  onOpenMenu: () => void;
}

function routeMeta(pathname: string) {
  const current = navigationItems.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  if (pathname.startsWith("/token/")) return { group: "Market", title: "Token workspace" };
  if (pathname.startsWith("/dev/")) return { group: "Development", title: "App shell" };
  if (!current) return { group: "Rpill", title: "Workspace" };
  const group = current.group === "workspace" ? "Workspace" : current.group === "account" ? "Account" : "Operations";
  return { group, title: current.shortLabel };
}

export function AppHeader({ onOpenMenu }: AppHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const meta = routeMeta(pathname);

  function openMarketSearch() {
    if (pathname === "/market") {
      document.getElementById("market-search")?.focus();
      return;
    }
    router.push("/market#market-search");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="flex min-h-[var(--rp-header-min-height)] min-w-0 items-center gap-3 px-[var(--rp-page-gutter-mobile)] sm:px-[var(--rp-page-gutter-tablet)] lg:px-[var(--rp-page-gutter-desktop)] xl:px-[var(--rp-page-gutter-wide)]">
        <IconButton label="Open navigation" icon={<MenuIcon />} onClick={onOpenMenu} className="rp-control lg:hidden" />
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="truncate font-mono text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-text-muted">{meta.group}</p>
          <p className="mt-1 truncate text-[0.8125rem] font-semibold text-text-primary">{meta.title}</p>
        </div>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <IconButton
            label="Search launches"
            icon={<SearchIcon />}
            className="rp-control"
            onClick={openMarketSearch}
          />
          <NetworkSelect className="hidden min-w-0 lg:block" />
          <IconButton
            label="Open activity"
            icon={<BellIcon />}
            className="rp-control"
            onClick={() => router.push("/activity")}
          />
          <WalletButton />
        </div>
      </div>
    </header>
  );
}
