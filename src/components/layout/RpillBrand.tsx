import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

export interface RpillBrandProps {
  compact?: boolean;
  className?: string;
}

export function RpillBrand({ compact = false, className }: RpillBrandProps) {
  return (
    <Link
      href="/market"
      aria-label="Rpill market home"
      className={cn("inline-flex min-w-0 items-center gap-3 rounded-control", className)}
    >
      <span className="grid size-[2.125rem] shrink-0 place-items-center overflow-hidden rounded-[0.625rem] border border-primary/45 bg-gradient-to-br from-primary/20 to-primary/[0.04] shadow-[0_8px_24px_rgba(236,69,79,0.18)]">
        <Image src="/rpill-logo.png" alt="" width={34} height={34} priority className="size-full object-cover" />
      </span>
      {compact ? null : <span className="truncate text-sm font-bold tracking-[-0.02em] text-text-primary">Rpill</span>}
    </Link>
  );
}
