"use client";

import { useCallback, useState, type ReactNode } from "react";
import { AppFooter } from "./AppFooter";
import { AppHeader } from "./AppHeader";
import { BottomNav } from "./BottomNav";
import { DesktopSidebar } from "./DesktopSidebar";
import { MarketTicker } from "./MarketTicker";
import { MobileDrawer } from "./MobileDrawer";
import { PageContainer } from "./PageContainer";

export interface AppShellProps {
  children: ReactNode;
  isAdmin?: boolean;
}

export function AppShell({ children, isAdmin = true }: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  return (
    <div className="min-h-dvh text-text-primary">
      <MarketTicker />
      <div className="lg:grid lg:grid-cols-[var(--rp-sidebar-width)_minmax(0,1fr)]">
        <DesktopSidebar isAdmin={isAdmin} />
        <div className="min-w-0">
          <AppHeader onOpenMenu={openDrawer} />
          <main
            id="main-content"
            className="min-w-0 pb-[calc(var(--rp-bottom-nav-height)+env(safe-area-inset-bottom)+1.25rem)] lg:pb-0"
          >
            <PageContainer data-testid="page-rail" className="py-5 sm:py-7 lg:py-8">
              {children}
            </PageContainer>
            <AppFooter />
          </main>
        </div>
      </div>
      <MobileDrawer open={drawerOpen} onClose={closeDrawer} isAdmin={isAdmin} />
      <BottomNav />
    </div>
  );
}
