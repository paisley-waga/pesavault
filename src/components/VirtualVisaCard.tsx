"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Lock,
  RotateCw,
  ShieldCheck,
  Unlock,
  Wifi,
} from "lucide-react";
import { CARD_HOLDER_NAME, VIRTUAL_CARD } from "@/lib/mockData";
import { formatMoney } from "@/lib/format";
import type { Currency } from "@/lib/types";

interface VirtualVisaCardProps {
  currency: Currency;
  lockSignal?: number;
  onRequestPin: (title: string, subtitle: string, onVerified: () => void) => void;
  onNotify: (message: string, tone?: "mint" | "coral") => void;
}

export function VirtualVisaCard({ currency, lockSignal = 0, onRequestPin, onNotify }: VirtualVisaCardProps) {
  useEffect(() => { if (lockSignal > 0) setIsFlipped(false); }, [lockSignal]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const [copiedField, setCopiedField] = useState<"number" | "cvv" | null>(null);

  const spendRatio = Math.min(
    100,
    Math.round(
      (VIRTUAL_CARD.monthlySpentKes / VIRTUAL_CARD.monthlyLimitKes) * 100
    )
  );

  const handleCopy = async (
    value: string,
    field: "number" | "cvv",
    label: string
  ) => {
    try {
      await navigator.clipboard.writeText(value.replace(/\s+/g, ""));
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopiedField(field);
    onNotify(`${label} copied`, "coral");
    window.setTimeout(() => {
      setCopiedField((curr) => (curr === field ? null : curr));
    }, 1800);
  };

  const handleFlip = () => {
    if (isFlipped) { setIsFlipped(false); return; }
    onRequestPin("Reveal Virtual Visa Details", "Verify your PIN to view full card number & CVV", () => setIsFlipped(true));
  };

  const handleToggleFreeze = () => {
    if (!isFrozen) {
      setIsFrozen(true);
      setIsFlipped(false);
      onNotify("Virtual Visa temporarily frozen", "coral");
      return;
    }
    onRequestPin("Unfreeze Virtual Visa", "Verify your PIN to re-enable card spend", () => {
      setIsFrozen(false);
      onNotify("Virtual Visa unfrozen", "mint");
    });
  };

  return (
    <section aria-label="Virtual Visa card" className="space-y-3">
      {/* Section Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold tracking-tight text-slate-100">
            Virtual Visa
          </h2>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              isFrozen
                ? "border border-[#F43F5E]/40 bg-[#F43F5E]/15 text-[#F43F5E]"
                : "border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isFrozen ? "bg-[#F43F5E]" : "bg-[#10B981]"
              }`}
            />
            {isFrozen ? "Frozen" : "Active"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleFlip}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-slate-100"
        >
          <RotateCw
            className={`h-3 w-3 transition-transform duration-500 ${
              isFlipped ? "rotate-180 text-[#F43F5E]" : "text-[#10B981]"
            }`}
          />
          {isFlipped ? "Show front" : "Tap to flip"}
        </button>
      </div>

      {/* 3D Flip Card Stage */}
      <div className="pv-perspective">
        <div
          role="button"
          tabIndex={0}
          aria-pressed={isFlipped}
          aria-label={
            isFlipped
              ? "Virtual Visa card back showing details. Press to flip to front."
              : "Virtual Visa card front. Press to flip and reveal card number, expiry, and CVV."
          }
          onClick={handleFlip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleFlip();
            }
          }}
          className={`pv-preserve-3d relative h-[222px] w-full cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#F43F5E]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090D16] rounded-[24px] ${
            isFlipped ? "pv-rotate-y-180" : ""
          }`}
        >
          {/* FRONT FACE */}
          <div className="pv-backface-hidden pv-card-metal absolute inset-0 overflow-hidden rounded-[24px] p-5">
            <div aria-hidden="true" className="pv-card-sheen absolute inset-0" />
            {/* Accent Hairline Border Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-[#10B981]/0 via-[#10B981]/70 to-[#F43F5E]/60"
            />

            {/* Subtle Geometric Rings */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full border border-[#F43F5E]/15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-3 -top-5 h-32 w-32 rounded-full border border-[#10B981]/15"
            />

            {isFrozen && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-[24px] bg-[#090D16]/75 backdrop-blur-[3px]">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F43F5E]/40 bg-[#F43F5E]/15 text-[#F43F5E]">
                  <Lock className="h-5 w-5" />
                </span>
                <p className="mt-2.5 text-xs font-semibold tracking-wider text-[#F43F5E] uppercase">
                  Card Locked
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Online &amp; contactless spend paused
                </p>
              </div>
            )}

            <div className="relative flex h-full flex-col justify-between">
              {/* Top Row */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold tracking-tight text-slate-50">
                      Pesa<span className="text-[#10B981]">Vault</span>
                    </span>
                    <span className="h-1 w-1 rounded-full bg-[#F43F5E]" />
                    <span className="font-mono text-[10px] tracking-[0.16em] text-slate-400 uppercase">
                      {VIRTUAL_CARD.tier}
                    </span>
                  </div>
                </div>
                <Wifi className="h-5 w-5 rotate-90 text-slate-300/80" />
              </div>

              {/* EMV Chip + Masked Card Number */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  {/* Metallic EMV Chip */}
                  <div
                    aria-hidden="true"
                    className="relative h-8 w-11 overflow-hidden rounded-lg border border-white/25 bg-gradient-to-br from-slate-200/30 via-slate-400/20 to-[#10B981]/25"
                  >
                    <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/25" />
                    <div className="absolute inset-y-0 left-1/3 w-px bg-white/25" />
                    <div className="absolute inset-y-0 right-1/3 w-px bg-white/25" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-medium text-slate-300">
                    <ShieldCheck className="h-3 w-3 text-[#10B981]" />
                    Tap to reveal
                  </span>
                </div>

                <p className="font-mono text-[18px] font-semibold tracking-[0.14em] text-slate-100 tabular-nums">
                  {VIRTUAL_CARD.maskedNumber}
                </p>
              </div>

              {/* Bottom Row: Cardholder + VISA Mark */}
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[9px] font-medium tracking-[0.18em] text-slate-400 uppercase">
                    Card Holder
                  </p>
                  <p className="mt-0.5 text-[13px] font-semibold tracking-[0.12em] text-slate-50">
                    {CARD_HOLDER_NAME}
                  </p>
                </div>

                <div className="text-right">
                  <span className="font-sans text-[22px] font-black italic tracking-tighter text-slate-50 drop-shadow-[0_0_16px_rgba(244,63,94,0.45)]">
                    VISA
                  </span>
                  <div className="mt-0.5 flex justify-end gap-1">
                    <span className="h-1 w-5 rounded-full bg-[#10B981]" />
                    <span className="h-1 w-3 rounded-full bg-[#F43F5E]" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="pv-backface-hidden pv-rotate-y-180 pv-card-metal-back absolute inset-0 overflow-hidden rounded-[24px]">
            {/* Top Coral Accent Hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#F43F5E]/80 via-[#F43F5E]/30 to-[#10B981]/70"
            />

            {/* Magnetic Stripe */}
            <div className="mt-5 h-9 w-full bg-[#06090F] shadow-inner" />

            <div className="flex h-[calc(100%-56px)] flex-col justify-between px-5 pb-4 pt-3.5">
              {/* Full Card Number + Copy */}
              <div>
                <p className="text-[9px] font-medium tracking-[0.18em] text-slate-400 uppercase">
                  Card Number
                </p>
                <div className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#090D16]/75 px-3 py-2">
                  <span className="font-mono text-[15px] font-semibold tracking-[0.12em] text-slate-50 tabular-nums">
                    {VIRTUAL_CARD.fullNumber}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(
                        VIRTUAL_CARD.fullNumber,
                        "number",
                        "Card number"
                      );
                    }}
                    aria-label="Copy full card number"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-slate-300 transition-colors hover:bg-[#F43F5E]/20 hover:text-[#F43F5E]"
                  >
                    {copiedField === "number" ? (
                      <Check className="h-3.5 w-3.5 text-[#10B981]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Expiry + CVV Row */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-white/10 bg-[#090D16]/65 px-3 py-2">
                  <p className="text-[9px] font-medium tracking-[0.16em] text-slate-400 uppercase">
                    Valid Thru
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-slate-50 tabular-nums">
                    {VIRTUAL_CARD.expiry}
                  </p>
                </div>

                <div className="rounded-xl border border-[#F43F5E]/30 bg-[#F43F5E]/[0.08] px-3 py-2">
                  <p className="text-[9px] font-medium tracking-[0.16em] text-[#F43F5E] uppercase">
                    CVV
                  </p>
                  <div className="mt-0.5 flex items-center justify-between gap-1">
                    <span className="font-mono text-sm font-bold text-slate-50 tabular-nums">
                      {VIRTUAL_CARD.cvv}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(VIRTUAL_CARD.cvv, "cvv", "CVV");
                      }}
                      aria-label="Copy CVV"
                      className="text-slate-300 transition-colors hover:text-[#F43F5E]"
                    >
                      {copiedField === "cvv" ? (
                        <Check className="h-3.5 w-3.5 text-[#10B981]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-end justify-center px-1">
                  <span className="font-mono text-[10px] tracking-[0.12em] text-slate-400 uppercase">
                    Tap card
                  </span>
                  <span className="text-[11px] font-semibold text-[#10B981]">
                    to flip
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Card Control Strip */}
      <div className="pv-glass flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-300">Monthly limit used</span>
            <span className="font-semibold text-slate-200 tabular-nums">
              {formatMoney(VIRTUAL_CARD.monthlySpentKes, currency, {
                compact: currency === "KES",
              })}{" "}
              <span className="text-slate-300 tabular-nums">({spendRatio}%)</span>
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#F43F5E] transition-all duration-500"
              style={{ width: `${spendRatio}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleFreeze}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
            isFrozen
              ? "border-[#10B981]/40 bg-[#10B981]/15 text-[#10B981] hover:bg-[#10B981]/25"
              : "border-[#F43F5E]/35 bg-[#F43F5E]/10 text-[#F43F5E] hover:bg-[#F43F5E]/20"
          }`}
        >
          {isFrozen ? (
            <>
              <Unlock className="h-3.5 w-3.5" />
              Unfreeze
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" />
              Freeze
            </>
          )}
        </button>
      </div>
    </section>
  );
}
