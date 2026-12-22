"use client";

import { useState } from "react";
import {
  ArrowDownLeft,
  Building2,
  Car,
  Check,
  Coffee,
  Copy,
  CreditCard,
  ShoppingBag,
  Smartphone,
  Zap,
} from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { Currency, Transaction, TransactionCategory } from "@/lib/types";

type FeedFilter = "all" | "in" | "out";

interface TransactionFeedProps {
  transactions: Transaction[];
  currency: Currency;
  balanceVisible: boolean;
  onNotify: (message: string, tone?: "mint" | "coral") => void;
}

function getCategoryIcon(category: TransactionCategory) {
  switch (category) {
    case "dining":
      return Coffee;
    case "groceries":
      return ShoppingBag;
    case "telecom":
      return Smartphone;
    case "income":
      return ArrowDownLeft;
    case "transport":
      return Car;
    case "utilities":
      return Zap;
    case "subscription":
      return CreditCard;
    default:
      return Building2;
  }
}

export function TransactionFeed({
  transactions,
  currency,
  balanceVisible,
  onNotify,
}: TransactionFeedProps) {
  const [filter, setFilter] = useState<FeedFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  const visibleTransactions = transactions.filter((tx) => {
    if (filter === "all") return true;
    return tx.direction === filter;
  });

  const handleCopyRef = async (ref: string) => {
    try {
      await navigator.clipboard.writeText(ref);
    } catch {
      // ignore clipboard errors in restricted browsers
    }
    setCopiedRef(ref);
    onNotify(`Reference ${ref} copied`, "mint");
    window.setTimeout(() => {
      setCopiedRef((curr) => (curr === ref ? null : curr));
    }, 1800);
  };

  return (
    <section aria-label="Transaction activity feed" className="space-y-3">
      {/* Header + Filter Pills */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-slate-100">
            Activity
          </h2>
          <p className="text-[11px] text-slate-400">
            {visibleTransactions.length} transactions · Nairobi live feed
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter transactions"
          className="inline-flex items-center rounded-full border border-white/10 bg-[#121826]/90 p-0.5"
        >
          {(
            [
              { id: "all", label: "All" },
              { id: "in", label: "In" },
              { id: "out", label: "Out" },
            ] as const
          ).map((item) => {
            const active = filter === item.id;
            const activeStyle =
              item.id === "out"
                ? "bg-[#F43F5E]/20 text-[#F43F5E]"
                : "bg-[#10B981]/20 text-[#10B981]";
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  active ? activeStyle : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Transaction Rows */}
      <div className="pv-glass divide-y divide-white/[0.06] overflow-hidden rounded-[24px]">
        {visibleTransactions.map((tx) => {
          const Icon = getCategoryIcon(tx.category);
          const isInflow = tx.direction === "in";
          const isExpanded = expandedId === tx.id;

          return (
            <div
              key={tx.id}
              className={`transition-colors ${
                tx.isNew ? "pv-animate-tx bg-[#10B981]/[0.04]" : ""
              } ${isExpanded ? "bg-white/[0.025]" : "hover:bg-white/[0.02]"}`}
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedId((curr) => (curr === tx.id ? null : tx.id))
                }
                aria-expanded={isExpanded}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${
                    isInflow
                      ? "border-[#10B981]/25 bg-[#10B981]/12 text-[#10B981]"
                      : "border-[#F43F5E]/25 bg-[#F43F5E]/12 text-[#F43F5E]"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-[13.5px] font-semibold text-slate-100">
                      {tx.title}
                    </p>
                    {tx.isNew && (
                      <span className="shrink-0 rounded-full bg-[#10B981]/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#10B981]">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11.5px] text-slate-400">
                    {tx.subtitle}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p
                    className={`text-[13.5px] font-semibold tabular-nums ${
                      isInflow ? "text-[#10B981]" : "text-[#F43F5E]"
                    }`}
                  >
                    {balanceVisible
                      ? formatMoney(tx.amountKes, currency, {
                          signed: isInflow ? "in" : "out",
                        })
                      : `${isInflow ? "+" : "-"}${currency} ••••`}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-slate-500">
                    {tx.timestamp}
                  </p>
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-white/[0.05] bg-[#090D16]/45 px-4 py-3 text-[11.5px]">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Reference
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className="font-mono font-semibold text-slate-200">
                          {tx.reference}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyRef(tx.reference)}
                          aria-label={`Copy reference ${tx.reference}`}
                          className="rounded p-0.5 text-slate-400 transition-colors hover:text-[#10B981]"
                        >
                          {copiedRef === tx.reference ? (
                            <Check className="h-3.5 w-3.5 text-[#10B981]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Channel
                      </p>
                      <p className="mt-0.5 font-medium text-slate-200">
                        {tx.channel}
                      </p>
                    </div>

                    {tx.recipientNumber && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">
                          {tx.channel === "Paybill"
                            ? "Paybill No."
                            : tx.channel === "Buy Goods Till"
                              ? "Till No."
                              : "Number"}
                        </p>
                        <p className="mt-0.5 font-mono text-slate-300">
                          {tx.recipientNumber}
                        </p>
                      </div>
                    )}

                    {tx.accountNumber && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">
                          Account
                        </p>
                        <p className="mt-0.5 font-mono text-slate-300">
                          {tx.accountNumber}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {visibleTransactions.length === 0 && (
          <div className="px-4 py-8 text-center text-xs text-slate-400">
            No transactions match this filter yet.
          </div>
        )}
      </div>
    </section>
  );
}
