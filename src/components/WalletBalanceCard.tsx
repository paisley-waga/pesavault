"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  Eye,
  EyeOff,
  ReceiptText,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { KES_PER_USD, formatMaskedMoney, formatMoney } from "@/lib/format";
import type { Currency, SendMode } from "@/lib/types";

interface WalletBalanceCardProps {
  balanceKes: number;
  currency: Currency;
  balanceVisible: boolean;
  totalInflowKes: number;
  totalOutflowKes: number;
  onToggleVisibility: () => void;
  onCurrencyChange: (currency: Currency) => void;
  onOpenSend: (mode: SendMode) => void;
  onOpenReceive: () => void;
  onFocusCard: () => void;
}

export function WalletBalanceCard({
  balanceKes,
  currency,
  balanceVisible,
  totalInflowKes,
  totalOutflowKes,
  onToggleVisibility,
  onCurrencyChange,
  onOpenSend,
  onOpenReceive,
  onFocusCard,
}: WalletBalanceCardProps) {
  return (
    <section
      aria-label="Wallet balance"
      className="pv-glass relative overflow-hidden rounded-[28px] p-5 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.9)]"
    >
      {/* Subtle Emerald Mint ambient corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#10B981]/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[#10B981]/8 blur-3xl"
      />

      <div className="relative">
        {/* Top Row: Label + Currency Switcher */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
            <span className="text-xs font-medium tracking-wide text-slate-400">
              Available Balance
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Display currency"
            className="relative grid grid-cols-2 rounded-full border border-white/10 bg-[#090D16]/90 p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={currency === "KES"}
              onClick={() => onCurrencyChange("KES")}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider transition-all ${
                currency === "KES"
                  ? "bg-[#10B981] text-[#090D16] shadow-[0_0_16px_rgba(16,185,129,0.45)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              KES
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={currency === "USD"}
              onClick={() => onCurrencyChange("USD")}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider transition-all ${
                currency === "USD"
                  ? "bg-[#10B981] text-[#090D16] shadow-[0_0_16px_rgba(16,185,129,0.45)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              USD
            </button>
          </div>
        </div>

        {/* Balance Display + Eye Toggle */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p
              className="truncate font-sans text-[32px] font-bold leading-none tracking-tight text-slate-50 tabular-nums"
              data-testid="wallet-balance"
            >
              {balanceVisible
                ? formatMoney(balanceKes, currency)
                : formatMaskedMoney(currency)}
            </p>
            <p className="mt-2 font-mono text-[11px] text-slate-400">
              {currency === "USD"
                ? `Mid-market rate · 1 USD = KES ${KES_PER_USD.toFixed(2)}`
                : "Demo wallet · Simulated payments only"}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleVisibility}
            aria-label={balanceVisible ? "Hide balance" : "Show balance"}
            title={balanceVisible ? "Hide balance" : "Show balance"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-[#10B981]/50 hover:bg-[#10B981]/10 hover:text-[#10B981] active:scale-95"
          >
            {balanceVisible ? (
              <Eye className="h-[18px] w-[18px]" />
            ) : (
              <EyeOff className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>

        {/* Compact Inflow / Outflow Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#10B981]/15 bg-[#10B981]/[0.06] px-3 py-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#10B981]/15 text-[#10B981]">
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Inflows
              </p>
              <p className="truncate text-xs font-semibold text-[#10B981] tabular-nums">
                {balanceVisible
                  ? formatMoney(totalInflowKes, currency, {
                      signed: "in",
                      compact: currency === "KES",
                    })
                  : "••••••"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl border border-[#F43F5E]/15 bg-[#F43F5E]/[0.06] px-3 py-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#F43F5E]/15 text-[#F43F5E]">
              <TrendingDown className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Spend
              </p>
              <p className="truncate text-xs font-semibold text-[#F43F5E] tabular-nums">
                {balanceVisible
                  ? formatMoney(totalOutflowKes, currency, {
                      signed: "out",
                      compact: currency === "KES",
                    })
                  : "••••••"}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-5 grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => onOpenSend("mpesa")}
            className="group flex flex-col items-center gap-1.5"
          >
            <span className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#10B981] text-[#090D16] shadow-[0_10px_24px_-8px_rgba(16,185,129,0.7)] transition-all group-hover:brightness-110 group-active:scale-95">
              <ArrowUpRight className="h-5 w-5 stroke-[2.25]" />
            </span>
            <span className="text-[11px] font-semibold text-slate-100">
              Send
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenReceive}
            className="group flex flex-col items-center gap-1.5"
          >
            <span className="flex h-12 w-full items-center justify-center rounded-2xl border border-white/10 bg-[#090D16]/75 text-[#10B981] transition-all group-hover:border-[#10B981]/45 group-hover:bg-[#10B981]/10 group-active:scale-95">
              <ArrowDownLeft className="h-5 w-5 stroke-[2.1]" />
            </span>
            <span className="text-[11px] font-medium text-slate-300">
              Receive
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenSend("paybill")}
            className="group flex flex-col items-center gap-1.5"
          >
            <span className="flex h-12 w-full items-center justify-center rounded-2xl border border-white/10 bg-[#090D16]/75 text-slate-200 transition-all group-hover:border-[#10B981]/40 group-hover:text-[#10B981] group-active:scale-95">
              <ReceiptText className="h-5 w-5 stroke-[1.9]" />
            </span>
            <span className="text-[11px] font-medium text-slate-300">
              Paybill
            </span>
          </button>

          <button
            type="button"
            onClick={onFocusCard}
            className="group flex flex-col items-center gap-1.5"
          >
            <span className="flex h-12 w-full items-center justify-center rounded-2xl border border-[#F43F5E]/25 bg-[#F43F5E]/[0.08] text-[#F43F5E] transition-all group-hover:border-[#F43F5E]/55 group-hover:bg-[#F43F5E]/15 group-active:scale-95">
              <CreditCard className="h-5 w-5 stroke-[1.9]" />
            </span>
            <span className="text-[11px] font-medium text-slate-300">
              Card
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
