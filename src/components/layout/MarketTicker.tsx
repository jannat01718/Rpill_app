"use client";

import { useEffect, useRef, useState } from "react";

const quotes = [
  { symbol: "RPILL", price: "$0.00312", change: "+4.82%" },
  { symbol: "ARC", price: "$0.0142", change: "-4.81%" },
  { symbol: "NOVA", price: "$0.00682", change: "+18.43%" },
  { symbol: "MESH", price: "$0.00273", change: "+6.22%" },
  { symbol: "SIGNAL", price: "$0.000803", change: "-1.46%" },
] as const;

function TickerGroup() {
  return (
    <div className="flex shrink-0 items-stretch" aria-hidden="true">
      {quotes.map((quote, index) => {
        const positive = quote.change.startsWith("+");
        return (
          <div key={quote.symbol} className="flex items-center gap-2.5 border-r border-white/[0.065] px-5 font-mono text-[0.625rem] font-semibold uppercase tracking-[0.075em] sm:px-6">
            <span className={`size-1.5 shrink-0 rounded-full ${index % 3 === 1 ? "bg-warning" : index % 3 === 2 ? "bg-secondary" : "bg-primary"}`} />
            <strong className="text-text-secondary">${quote.symbol}</strong>
            <span className="text-text-muted">{quote.price}</span>
            <span className={positive ? "text-success" : "text-danger"}>{quote.change}</span>
          </div>
        );
      })}
    </div>
  );
}

export function MarketTicker() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [visible, setVisible] = useState(true);
  const pausedRef = useRef(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionAllowed(!query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!motionAllowed || !visible || document.visibilityState === "hidden") return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    let frame = 0;
    let previous = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.min(now - previous, 64);
      previous = now;
      if (!pausedRef.current && viewport.scrollWidth > viewport.clientWidth) {
        viewport.scrollLeft += elapsed * 0.028;
        const half = viewport.scrollWidth / 2;
        if (viewport.scrollLeft >= half) viewport.scrollLeft -= half;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [motionAllowed, visible]);

  return (
    <div
      ref={viewportRef}
      className="h-[var(--rp-ticker-height)] overflow-hidden border-b border-primary/15 bg-[#0a0a0c] text-text-muted"
      role="region"
      aria-label="Experimental market snapshot ticker"
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; }}
      onFocusCapture={() => { pausedRef.current = true; }}
      onBlurCapture={() => { pausedRef.current = false; }}
    >
      <div className="flex h-full w-max min-w-full items-stretch">
        <div className="sticky left-0 z-10 flex shrink-0 items-center border-r border-primary/20 bg-[#0a0a0c] px-3 font-mono text-[0.5625rem] font-bold uppercase tracking-wider text-warning">Snapshot</div>
        <TickerGroup />
        <TickerGroup />
      </div>
    </div>
  );
}
