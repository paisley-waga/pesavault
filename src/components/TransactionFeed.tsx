"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { formatMoney } from "@/lib/format";
import { hiddenAmount } from "@/lib/hidden-amount";
import type { Currency, Transaction } from "@/lib/types";

interface TransactionFeedProps {
  transactions: Transaction[];
  currency: Currency;
  balanceVisible: boolean;
  onNotify: (message: string, tone?: "mint" | "coral") => void;
}

type DirectionFilter = "all" | "in" | "out";

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  });
}

function ChannelBadge({ channel }: { channel: string }) {
  const style = /visa/i.test(channel)
    ? "bg-[#F43F5E]/10 text-[#F43F5E] ring-[#F43F5E]/30"
    : /m-?pesa|till|paybill/i.test(channel)
      ? "bg-[#10B981]/10 text-[#10B981] ring-[#10B981]/30"
      : "bg-slate-500/10 text-slate-300 ring-slate-400/30";

  return (
    <span
      className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ${style}`}
    >
      {channel}
    </span>
  );
}

export function TransactionFeed({
  transactions,
  currency,
  balanceVisible,
  onNotify,
}: TransactionFeedProps) {
  const [filter, setFilter] = useState<DirectionFilter>("all");
  const [query, setQuery] = useState<string>("");
  const [selected, setSelected] = useState<Transaction | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!selected) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selected]);

  const filteredTransactions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (filter !== "all" && tx.direction !== filter) return false;
      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.subtitle.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.channel.toLowerCase().includes(q)
      );
    });
  }, [transactions, filter, query]);

  const formatAmount = (tx: Transaction) => {
    const sign = tx.direction === "in" ? "+" : "−";
    return `${sign} ${formatMoney(tx.amountKes, currency)}`;
  };

  const displayAmount = (tx: Transaction) =>
    balanceVisible ? formatAmount(tx) : hiddenAmount(tx.direction, currency);

  const amountColor = (tx: Transaction) =>
    tx.direction === "in" ? "text-[#10B981]" : "text-[#F43F5E]";

  const receiptRows = (tx: Transaction): [string, string][] => {
    const rows: [string, string | undefined][] = [
      ["Reference", tx.reference],
      ["Date & Time", formatDate(tx.timestamp)],
      [tx.direction === "in" ? "From" : "To", tx.title],
      ["Details", tx.subtitle],
      ["Phone / Till", tx.recipientNumber],
      ["Account No.", tx.accountNumber],
      ["Category", tx.category],
    ];
    return rows.filter((row): row is [string, string] => Boolean(row[1]));
  };

  const closeReceipt = () => dialogRef.current?.close();

  const copyReceipt = async (tx: Transaction) => {
    const text = [
      "PesaVault Digital Receipt",
      `Amount: ${formatAmount(tx)}`,
      `Channel: ${tx.channel}`,
      ...receiptRows(tx).map(([label, value]) => `${label}: ${value}`),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      closeReceipt();
      onNotify(`Receipt ${tx.reference} copied`, "mint");
    } catch {
      closeReceipt();
      onNotify("Could not copy receipt — check clipboard permissions", "coral");
    }
  };

  return (
    <section className="rounded-3xl border border-white/[0.08] bg-[#121826]/90 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-50">Recent Activity</h2>
          <p className="text-[11px] text-slate-400">
            Tap any item for digital receipt
          </p>
        </div>

        <div className="flex rounded-full border border-white/[0.08] bg-[#090D16] p-0.5 text-[11px] font-semibold">
          {(["all", "in", "out"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-2.5 py-1 capitalize transition-colors ${
                filter === tab
                  ? "bg-[#10B981] text-[#090D16]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search merchant, M-Pesa ref, or channel..."
          className="w-full rounded-xl border border-white/[0.08] bg-[#090D16] py-2 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#10B981]/50 focus:outline-none"
        />
      </div>

      {filteredTransactions.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-400">
          No matching transactions found.
        </p>
      ) : (
        <ul className="divide-y divide-white/[0.06]">
          {filteredTransactions.map((tx) => (
            <li key={tx.id}>
              <button
                type="button"
                onClick={() => setSelected(tx)}
                aria-haspopup="dialog"
                className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-white/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#10B981]"
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-semibold text-slate-100">
                      {tx.title}
                    </span>
                    {tx.isNew && (
                      <span className="rounded bg-[#10B981]/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#10B981]">
                        New
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                    {tx.subtitle}
                  </span>
                </span>

                <span className="shrink-0 text-right">
                  <span
                    className={`block text-xs font-bold tabular-nums ${amountColor(tx)}`}
                  >
                    {displayAmount(tx)}
                  </span>
                  <ChannelBadge channel={tx.channel} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <dialog
          ref={dialogRef}
          onClose={() => setSelected(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeReceipt();
          }}
          aria-labelledby="receipt-title"
          className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-3xl border border-white/10 bg-[#121826] p-0 text-slate-50 shadow-2xl backdrop:bg-[#090D16]/85 backdrop:backdrop-blur-md"
        >
          <div className="p-5">
            <div className="flex items-center justify-between">
              <h3 id="receipt-title" className="text-sm font-bold">
                PesaVault Digital Receipt
              </h3>
              <ChannelBadge channel={selected.channel} />
            </div>

            <p
              className={`my-5 text-center text-2xl font-extrabold tabular-nums ${amountColor(selected)}`}
            >
              {displayAmount(selected)}
            </p>

            <dl className="border-t border-dashed border-white/15 pt-2">
              {receiptRows(selected).map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 py-2 text-xs"
                >
                  <dt className="shrink-0 text-slate-400">{label}</dt>
                  <dd className="min-w-0 break-words text-right font-medium text-slate-100">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={closeReceipt}
                className="flex-1 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/5"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => copyReceipt(selected)}
                className="flex-1 rounded-xl bg-[#10B981] py-2.5 text-xs font-bold text-[#090D16] hover:brightness-110"
              >
                Copy Receipt
              </button>
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}

