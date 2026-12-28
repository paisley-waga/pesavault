"use client";

import { useMemo } from "react";
import {
  BarChart3,
  CheckCircle2,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { Currency, Transaction } from "@/lib/types";

interface SpendAnalyticsPanelProps {
  transactions: Transaction[];
  balanceKes: number;
  currency: Currency;
  balanceVisible: boolean;
  totalInflowKes: number;
  totalOutflowKes: number;
  onSimulateDeposit: (amountKes: number) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  dining: "Dining & Coffee",
  groceries: "Groceries & Retail",
  telecom: "Airtime & Data",
  transport: "Transport & Fuel",
  utilities: "Bills & Utilities",
  transfer: "M-Pesa Transfers",
  subscription: "Digital & Visa",
};

export function SpendAnalyticsPanel({
  transactions,
  balanceKes,
  currency,
  balanceVisible,
  totalInflowKes,
  totalOutflowKes,
  onSimulateDeposit,
}: SpendAnalyticsPanelProps) {
  const analytics = useMemo(() => {
    const outflows = transactions.filter((t) => t.direction === "out");
    const byCategory: Record<string, number> = {};
    let mpesaOut = 0;
    let visaOut = 0;

    for (const tx of outflows) {
      byCategory[tx.category] = (byCategory[tx.category] || 0) + tx.amountKes;
      if (tx.channel === "Virtual Visa") {
        visaOut += tx.amountKes;
      } else {
        mpesaOut += tx.amountKes;
      }
    }

    const sortedCategories = Object.entries(byCategory)
      .map(([key, amount]) => ({
        key,
        label: CATEGORY_LABELS[key] || key,
        amount,
        pct: totalOutflowKes > 0 ? Math.round((amount / totalOutflowKes) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);

    const totalChannel = mpesaOut + visaOut;
    const mpesaPct = totalChannel > 0 ? Math.round((mpesaOut / totalChannel) * 100) : 70;
    const visaPct = 100 - mpesaPct;
    const savingsRate =
      totalInflowKes > 0
        ? Math.max(0, Math.round(((totalInflowKes - totalOutflowKes) / totalInflowKes) * 100))
        : 0;

    return {
      sortedCategories,
      mpesaPct,
      visaPct,
      savingsRate,
      txCount: transactions.length,
    };
  }, [transactions, totalInflowKes, totalOutflowKes]);

  const mask = (val: number) =>
    balanceVisible ? formatMoney(val, currency) : `${currency} ••••••`;

  return (
    <aside
      aria-label="Live Vault Telemetry and Spend Analytics"
      className="flex w-full max-w-[430px] flex-col gap-6 rounded-[28px] border border-white/[0.09] bg-[#121826]/75 p-4 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:rounded-[38px] sm:p-6 lg:h-[min(880px,calc(100dvh-48px))] lg:max-w-[440px] lg:justify-between"
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#10B981]/30 bg-[#090D16] text-[#10B981]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-50">
                Vault Telemetry &amp; Analytics
              </h2>
              <p className="text-[11px] text-slate-400">
                Real-time cashflow engine · {analytics.txCount} events
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1 text-[10.5px] font-semibold text-[#10B981]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10B981]" />
            Demo data
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/[0.07] bg-[#090D16]/90 p-3.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Net Retention</span>
              <TrendingUp className="h-3.5 w-3.5 text-[#10B981]" />
            </div>
            <p className="mt-1.5 text-xl font-bold text-[#10B981]">
              {analytics.savingsRate}%
            </p>
            <p className="mt-0.5 text-[10.5px] text-slate-500">
              Inflow kept in vault
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#090D16]/90 p-3.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Available Liquid</span>
              <TrendingDown className="h-3.5 w-3.5 text-[#F43F5E]" />
            </div>
            <p className="mt-1.5 truncate text-lg font-bold text-slate-50">
              {mask(balanceKes)}
            </p>
            <p className="mt-0.5 text-[10.5px] text-slate-500">
              Simulated payment balance
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#090D16]/90 p-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">
              Spend Rail Distribution
            </span>
            <span className="text-xs text-slate-300 tabular-nums">
              {mask(totalOutflowKes)} total out
            </span>
          </div>

          <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              style={{ width: `${analytics.mpesaPct}%` }}
              className="bg-[#10B981] transition-all duration-500"
            />
            <div
              style={{ width: `${analytics.visaPct}%` }}
              className="bg-[#F43F5E] transition-all duration-500"
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 font-medium text-[#10B981]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              M-Pesa / Till ({analytics.mpesaPct}%)
            </span>
            <span className="flex items-center gap-1.5 font-medium text-[#F43F5E]">
              <span className="h-2 w-2 rounded-full bg-[#F43F5E]" />
              Virtual Visa ({analytics.visaPct}%)
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#090D16]/90 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200">
              Top Outflow Categories
            </span>
            <span className="text-xs text-slate-300">Auto-updated</span>
          </div>

          <div className="space-y-3">
            {analytics.sortedCategories.map((cat, idx) => (
              <div key={cat.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-300">{cat.label}</span>
                  <span className="font-semibold text-slate-100">
                    {mask(cat.amount)}{" "}
                    <span className="text-xs text-slate-300 tabular-nums">
                      ({cat.pct}%)
                    </span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    style={{ width: `${Math.max(8, cat.pct)}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0 ? "bg-[#F43F5E]" : "bg-[#10B981]"
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#10B981]/25 bg-gradient-to-br from-[#10B981]/12 via-[#090D16] to-[#F43F5E]/10 p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold text-slate-100">
          <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
          Interactive Demo Action
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
          Simulate a deposit or transfer inside the demo to watch all metrics recalculate live.
        </p>

        <button
          type="button"
          onClick={() => onSimulateDeposit(25000)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-bold text-[#090D16] shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)] transition-transform hover:brightness-110 active:scale-[0.98]"
        >
          <CheckCircle2 className="h-4 w-4 stroke-[2.5]" />
          <span>Simulate Instant Payday (+KES 25,000)</span>
        </button>
      </div>
    </aside>
  );
}
