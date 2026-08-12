"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const slides = [
  {
    id: "slide-1",
    eyebrow: "Multi-wallet access",
    titleLine1: "Signal-first launches",
    titleLine2: "now live on Rpill",
    accent: "Launch with cleaner market context and wallet-native onboarding.",
    labels: ["Verified creators", "Wallet-ready", "Live campaigns"],
    bubbles: ["BW", "MM", "TW", "OK"],
  },
  {
    id: "slide-2",
    eyebrow: "Creator season",
    titleLine1: "Trade, earn and grow",
    titleLine2: "one rewards surface",
    accent: "Unified rewards, launch visibility and community activation in one banner rail.",
    labels: ["Rewards vault", "Season points", "Community tasks"],
    bubbles: ["RP", "ETH", "AIR", "SOC"],
  },
  {
    id: "slide-3",
    eyebrow: "Community momentum",
    titleLine1: "Spot the next",
    titleLine2: "trending room faster",
    accent: "A compact banner inspired by modern launchpads, tuned for quick mobile scanning.",
    labels: ["Live rooms", "Market pulse", "Fast discovery"],
    bubbles: ["AI", "MEME", "DEX", "DAO"],
  },
] as const;

export function CampaignBanner() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (paused) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setActive((current) => (current + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section
      aria-label="Rpill ecosystem campaign"
      className="relative min-w-0 overflow-hidden rounded-[1rem] border border-primary/20 bg-[#090a0c] shadow-[0_1px_0_rgba(255,255,255,0.03)_inset,0_18px_50px_rgba(0,0,0,0.24)]"
      data-testid="market-campaign"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_100%,rgba(41,255,123,0.12),transparent_25%),radial-gradient(circle_at_84%_16%,rgba(236,69,79,0.14),transparent_22%),linear-gradient(180deg,rgba(255,255,255,0.015),rgba(255,255,255,0))]" aria-hidden="true" />
      <div className="absolute inset-0 opacity-[0.13] [background-image:linear-gradient(rgba(79,255,145,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(79,255,145,0.16)_1px,transparent_1px)] [background-size:26px_26px]" aria-hidden="true" />

      <div className="relative overflow-hidden">
        <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${active * 100}%)` }}>
          {slides.map((slide) => (
            <article id={slide.id} key={slide.id} className="grid min-h-[12rem] w-full shrink-0 gap-4 px-4 py-4 sm:min-h-[14rem] sm:px-5 sm:py-5 lg:grid-cols-[minmax(0,1.1fr)_18rem] lg:items-center lg:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#f4d26b]">
                  <span>{slide.eyebrow}</span>
                  <span className="hidden size-1.5 rounded-full bg-[#40ff84] sm:inline-flex" aria-hidden="true" />
                  <span className="hidden text-[#7cf5a6] sm:inline">Campaign</span>
                </div>
                <h2 className="mt-3 max-w-[32rem] text-[1.7rem] font-extrabold leading-[1.02] tracking-[-0.05em] text-white sm:text-[2.35rem]">
                  {slide.titleLine1}
                  <br />
                  <span className="bg-gradient-to-r from-[#ffd44d] via-[#8ef26d] to-[#36ff8c] bg-clip-text text-transparent">{slide.titleLine2}</span>
                </h2>
                <p className="mt-2 max-w-[30rem] text-[0.75rem] leading-6 text-text-secondary sm:text-[0.8125rem]">
                  {slide.accent}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {slide.labels.map((label, index) => (
                    <span key={label} className={`inline-flex items-center rounded-[0.85rem] border px-3 py-1.5 text-[0.72rem] font-semibold ${index === 0 ? "border-[#2eff8a]/25 bg-[#2eff8a]/10 text-[#a2ffbf]" : "border-white/10 bg-white/[0.03] text-text-secondary"}`}>
                      {label}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <Link href="/launch" className="rp-primary-button inline-flex min-h-10 items-center justify-center px-4 text-[0.75rem] font-semibold">
                    Launch now
                  </Link>
                  <Link href="/rewards" className="rp-control inline-flex min-h-10 items-center justify-center px-4 text-[0.75rem] font-semibold">
                    View rewards
                  </Link>
                </div>
              </div>

              <div className="relative hidden min-h-[12.5rem] lg:block">
                <div className="absolute inset-x-6 bottom-0 h-5 rounded-full bg-[#32ff7e]/18 blur-2xl" aria-hidden="true" />
                <div className="absolute right-0 top-4 grid w-[16rem] grid-cols-2 gap-3">
                  {slide.bubbles.map((bubble, index) => (
                    <div
                      key={bubble}
                      className={`grid aspect-square place-items-center rounded-full border text-center shadow-[0_14px_28px_rgba(0,0,0,0.3)] ${index === 0 ? "border-[#d6ff6b]/35 bg-[radial-gradient(circle_at_32%_28%,rgba(255,255,255,0.45),rgba(111,255,68,0.26),rgba(14,18,22,0.96))] text-white" : index === 1 ? "border-white/10 bg-[radial-gradient(circle_at_32%_28%,rgba(255,255,255,0.36),rgba(62,72,255,0.24),rgba(14,18,22,0.96))] text-white" : index === 2 ? "border-white/10 bg-[radial-gradient(circle_at_32%_28%,rgba(255,255,255,0.38),rgba(255,92,106,0.24),rgba(14,18,22,0.96))] text-white" : "border-white/10 bg-[radial-gradient(circle_at_32%_28%,rgba(255,255,255,0.34),rgba(255,175,58,0.22),rgba(14,18,22,0.96))] text-white"}`}
                      style={{ marginTop: index % 2 ? "2rem" : "0" }}
                    >
                      <span className="px-3 text-[1.15rem] font-bold tracking-[-0.05em]">{bubble}</span>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="relative flex items-center justify-center gap-2 pb-3 sm:pb-4">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Show banner ${index + 1}`}
            aria-pressed={active === index}
            aria-controls={slide.id}
            onClick={() => setActive(index)}
            className={`h-2.5 rounded-full transition-all ${active === index ? "w-8 bg-white" : "w-2.5 bg-white/35 hover:bg-white/50"}`}
          />
        ))}
      </div>
    </section>
  );
}
