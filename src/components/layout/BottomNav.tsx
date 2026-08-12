"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mobilePrimaryNavigation } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { NavIcon } from "./NavIcon";

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Mobile primary navigation"
      className="fixed inset-x-0 bottom-0 z-40 bg-[#070708]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_0_rgba(236,69,79,0.14),0_-10px_28px_rgba(0,0,0,0.22)] backdrop-blur-xl lg:hidden"
    >
      <div className="grid min-h-[var(--rp-bottom-nav-height)] grid-cols-5 px-1">
        {mobilePrimaryNavigation.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 font-mono text-[0.625rem] font-semibold",
                active ? "bg-gradient-to-b from-primary/10 to-primary/[0.025] text-secondary" : "text-text-muted hover:text-text-primary",
              )}
            >
              {active ? <span className="absolute inset-x-[28%] top-0 h-0.5 rounded-b bg-gradient-to-r from-primary to-secondary shadow-[0_0_9px_rgba(236,69,79,0.48)]" aria-hidden="true" /> : null}
              <NavIcon name={item.icon} size={19} />
              <span className="max-w-full truncate">{item.shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
