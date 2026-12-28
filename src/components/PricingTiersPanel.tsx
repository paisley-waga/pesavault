"use client";

import { useState } from "react";
import { Check, CreditCard, ShieldCheck } from "lucide-react";

interface PricingTier {
  id: "standard" | "virtual" | "vault-plus";
  name: string;
  badge: string;
  priceKes: number;
  cadence: string;
  limitLabel: string;
  stepHeight: string;
  accent: string;
  borderActive: string;
  perks: string[];
  disclosure: string;
}

const PRICING_TIERS: PricingTier[] = [
  {
    id: "standard",
    name: "Standard Wallet",
    badge: "Entry",
    priceKes: 0,
    cadence: "/ month",
    limitLabel: "Up to KES 70,000 / day",
    stepHeight: "min-h-[150px]",
    accent: "text-slate-200",
    borderActive: "border-white/25",
    perks: [
      "M-Pesa / Till simulated rail",
      "Basic spend analytics",
      "Standard transaction receipts",
    ],
    disclosure: "Simulated demo tier. No real fees charged.",
  },
  {
    id: "virtual",
    name: "Virtual Visa",
    badge: "Popular",
    priceKes: 150,
    cadence: "/ month",
    limitLabel: "Up to KES 250,000 / day",
    stepHeight: "min-h-[184px]",
    accent: "text-[#10B981]",
    borderActive: "border-[#10B981]/60",
    perks: [
      "Instant card freeze & reveal PIN",
      "Monthly limit progress tracking",
      "Full outflow rail telemetry",
    ],
    disclosure: "Simulated KES 150/mo schedule for demo display only.",
  },
  {
    id: "vault-plus",
    name: "Vault Plus",
    badge: "Pro",
    priceKes: 450,
    cadence: "/ month",
    limitLabel: "Up to KES 500,000 / day",
    stepHeight: "min-h-[218px]",
    accent: "text-[#F43F5E]",
    borderActive: "border-[#F43F5E]/60",
    perks: [
      "Priority MMF Lock Savings tiers",
      "Extended audit log exports",
      "Custom alert thresholds",
    ],
    disclosure: "Simulated KES 450/mo schedule for demo display only.",
  },
];

type BillingPreviewState =
  | "idle"
  | "checkout"
  | "confirmed"
  | "cancelled"
  | "network_error"
  | "payment_failed"
  | "on_hold";

const PREVIEW_MESSAGES: Record<
  Exclude<BillingPreviewState, "idle" | "checkout">,
  { title: string; detail: string; tone: string }
> = {
  confirmed: {
    title: "Payment confirmed",
    detail: "Simulated preview unlocked (ref PV-DEMO-04).",
    tone: "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]",
  },
  cancelled: {
    title: "Payment cancelled. Nothing was taken",
    detail: "Your selected tier is still active for another try.",
    tone: "border-white/15 bg-white/5 text-slate-200",
  },
  network_error: {
    title: "Can't reach payments. Try again",
    detail: "Simulated checkout gateway timeout.",
    tone: "border-[#F43F5E]/40 bg-[#F43F5E]/10 text-[#F43F5E]",
  },
  payment_failed: {
    title: "Your payment failed",
    detail: "Simulated card decline; retry or switch tiers.",
    tone: "border-[#F43F5E]/40 bg-[#F43F5E]/10 text-[#F43F5E]",
  },
  on_hold: {
    title: "Your account is on hold",
    detail: "Read-only demo preview while billing state is paused.",
    tone: "border-amber-400/40 bg-amber-400/10 text-amber-200",
  },
};

export function PricingTiersPanel() {
  const [previewState, setPreviewState] = useState<BillingPreviewState>("idle");
  const [selectedId, setSelectedId] = useState<PricingTier["id"]>("virtual");
  const activeTier =
    PRICING_TIERS.find((t) => t.id === selectedId) ?? PRICING_TIERS[1];

  return (
    <section
      aria-label="Account tiers and simulated fee schedule"
      className="rounded-3xl border border-white/10 bg-[#121826]/95 p-4 text-slate-100 sm:p-6"
    >
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#10B981]">
            Transparent Demo Pricing
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-white sm:text-xl">
            Account Tiers &amp; Limits
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Tap a stacked card or staircase step to inspect simulated KES fees and daily limits.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-2.5 py-1 text-[11px] font-medium text-[#10B981]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Demo schedule only
        </span>
      </div>

      {/* Stacked Credit Cards */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {PRICING_TIERS.map((tier, idx) => {
          const isActive = tier.id === selectedId;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedId(tier.id)}
              aria-pressed={isActive}
              className={`relative flex flex-col justify-between rounded-2xl border p-4 text-left transition-all active:scale-[0.99] ${
                isActive
                  ? `${tier.borderActive} bg-[#090D16] ring-1 ring-white/10`
                  : "border-white/10 bg-[#090D16]/60 hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <CreditCard className="h-3.5 w-3.5" />
                  Card 0{idx + 1}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    isActive
                      ? "bg-[#10B981]/15 text-[#10B981]"
                      : "bg-white/5 text-slate-300"
                  }`}
                >
                  {tier.badge}
                </span>
              </div>

              <div className="mt-4">
                <p className="text-sm font-bold text-white">{tier.name}</p>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {tier.priceKes === 0
                    ? "KES 0"
                    : `KES ${tier.priceKes.toLocaleString("en-KE")}`}
                  <span className="ml-1 font-sans text-xs font-normal text-slate-400">
                    {tier.cadence}
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-slate-400">{tier.limitLabel}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Pricing Staircase */}
      <div className="mb-5 grid items-end gap-3 sm:grid-cols-3">
        {PRICING_TIERS.map((tier, idx) => {
          const isActive = tier.id === selectedId;
          return (
            <button
              key={`step-${tier.id}`}
              type="button"
              onClick={() => setSelectedId(tier.id)}
              aria-pressed={isActive}
              className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-colors ${
                tier.stepHeight
              } ${
                isActive
                  ? "border-[#10B981]/60 bg-[#10B981]/10"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20"
              }`}
            >
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Step {idx + 1}
                </p>
                <p className={`mt-1 text-sm font-bold ${isActive ? "text-[#10B981]" : "text-white"}`}>
                  {tier.name}
                </p>
              </div>

              <ul className="mt-3 space-y-1.5">
                {tier.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2 text-xs text-slate-300">
                    <Check
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isActive ? "text-[#10B981]" : "text-slate-500"
                      }`}
                    />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      {/* Simulated billing preview states (1, 2, 4, 5, 7, 12, 16) */}
      <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#090D16]/70 p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium text-slate-200">
            Simulated checkout states
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setPreviewState("checkout")}
              className="rounded-lg border border-white/15 px-2.5 py-1 text-slate-200 hover:border-white/30"
            >
              Going to checkout
            </button>
            <button
              type="button"
              onClick={() => setPreviewState("confirmed")}
              className="rounded-lg border border-[#10B981]/40 px-2.5 py-1 text-[#10B981]"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setPreviewState("cancelled")}
              className="rounded-lg border border-white/15 px-2.5 py-1 text-slate-300"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setPreviewState("network_error")}
              className="rounded-lg border border-[#F43F5E]/40 px-2.5 py-1 text-[#F43F5E]"
            >
              Network error
            </button>
            <button
              type="button"
              onClick={() => setPreviewState("payment_failed")}
              className="rounded-lg border border-[#F43F5E]/40 px-2.5 py-1 text-[#F43F5E]"
            >
              Failed
            </button>
            <button
              type="button"
              onClick={() => setPreviewState("on_hold")}
              className="rounded-lg border border-amber-400/40 px-2.5 py-1 text-amber-200"
            >
              On hold
            </button>
          </div>
        </div>
        {previewState === "checkout" && (
          <div className="rounded-lg border border-white/15 bg-[#121826] px-3 py-2 text-slate-200">
            Going to checkout… (simulated preview, no charge)
          </div>
        )}
        {previewState !== "idle" && previewState !== "checkout" && (
          <div
            className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${PREVIEW_MESSAGES[previewState].tone}`}
          >
            <div>
              <p className="font-medium">{PREVIEW_MESSAGES[previewState].title}</p>
              <p className="text-[11px] opacity-90">
                {PREVIEW_MESSAGES[previewState].detail}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPreviewState("idle")}
              className="rounded border border-current/30 px-2 py-0.5 text-[11px]"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* Active tier disclosure */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#090D16]/70 px-3.5 py-2.5 text-xs text-slate-300">
        <span>
          <strong className="text-white">{activeTier.name}:</strong>{" "}
          {activeTier.disclosure}
        </span>
        <span className="font-mono text-[11px] text-[#10B981]">
          {activeTier.limitLabel}
        </span>
      </div>
    </section>
  );
}
