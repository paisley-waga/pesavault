"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ReceiptText,
  Smartphone,
  Store,
  X,
} from "lucide-react";
import { AMOUNT_CHIPS, QUICK_PRESETS } from "@/lib/mockData";
import { formatMoney } from "@/lib/format";
import type { Currency, SendMode, Transaction } from "@/lib/types";

interface SendMoneyDrawerProps {
  isOpen: boolean;
  initialMode: SendMode;
  balanceKes: number;
  currency: Currency;
  onClose: () => void;
  onSubmitSend: (payload: {
    mode: SendMode;
    recipientName: string;
    recipientNumber: string;
    accountNumber?: string;
    amountKes: number;
  }) => Promise<Transaction>;
  onNotify: (message: string, tone?: "mint" | "coral") => void;
}

const MODE_META: Record<
  SendMode,
  {
    label: string;
    shortLabel: string;
    icon: typeof Smartphone;
    numberLabel: string;
    numberPlaceholder: string;
    nameLabel: string;
    namePlaceholder: string;
  }
> = {
  mpesa: {
    label: "Send to M-Pesa",
    shortLabel: "M-Pesa",
    icon: Smartphone,
    numberLabel: "Phone Number",
    numberPlaceholder: "07XX XXX XXX",
    nameLabel: "Recipient Name (optional)",
    namePlaceholder: "e.g. Wanjiku Mwangi",
  },
  till: {
    label: "Buy Goods Till",
    shortLabel: "Till",
    icon: Store,
    numberLabel: "Till Number",
    numberPlaceholder: "e.g. 548921",
    nameLabel: "Merchant Name (optional)",
    namePlaceholder: "e.g. Java House Westlands",
  },
  paybill: {
    label: "Paybill",
    shortLabel: "Paybill",
    icon: ReceiptText,
    numberLabel: "Business / Paybill No.",
    numberPlaceholder: "e.g. 888880",
    nameLabel: "Biller Name (optional)",
    namePlaceholder: "e.g. KPLC Prepaid",
  },
};

export function SendMoneyDrawer({
  isOpen,
  initialMode,
  balanceKes,
  currency,
  onClose,
  onSubmitSend,
  onNotify,
}: SendMoneyDrawerProps) {
  const [mode, setMode] = useState<SendMode>(initialMode);
  const [recipientNumber, setRecipientNumber] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Transaction | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const meta = MODE_META[mode];
  const parsedAmount = Number(amountInput.replace(/,/g, ""));
  const hasValidAmount = Number.isFinite(parsedAmount) && parsedAmount > 0;
  const remainingKes = hasValidAmount ? balanceKes - parsedAmount : balanceKes;
  const isInsufficient = hasValidAmount && parsedAmount > balanceKes;

  const switchMode = (nextMode: SendMode) => {
    setMode(nextMode);
    setRecipientNumber("");
    setRecipientName("");
    setAccountNumber("");
    setError(null);
    setReceipt(null);
  };

  const applyPreset = (preset: {
    name: string;
    number: string;
    accountNumber?: string;
  }) => {
    setRecipientName(preset.name);
    setRecipientNumber(preset.number);
    setAccountNumber(preset.accountNumber ?? "");
    setError(null);
  };

  const handleClose = () => {
    setReceipt(null);
    setError(null);
    setAmountInput("");
    setRecipientNumber("");
    setRecipientName("");
    setAccountNumber("");
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedNumber = recipientNumber.trim();
    if (!trimmedNumber) {
      setError(`Enter a valid ${meta.numberLabel.toLowerCase()}.`);
      return;
    }
    if (mode === "mpesa" && trimmedNumber.replace(/\D/g, "").length < 9) {
      setError("Enter a valid Kenyan phone number (e.g. 0722 618 409).");
      return;
    }
    if (mode === "till" && trimmedNumber.replace(/\D/g, "").length < 5) {
      setError("Enter a valid Buy Goods Till number.");
      return;
    }
    if (mode === "paybill") {
      if (trimmedNumber.replace(/\D/g, "").length < 5) {
        setError("Enter a valid Paybill business number.");
        return;
      }
      if (!accountNumber.trim()) {
        setError("Enter the Paybill account number.");
        return;
      }
    }
    if (!hasValidAmount || parsedAmount < 10) {
      setError("Enter an amount of at least KES 10.00.");
      return;
    }
    if (parsedAmount > balanceKes) {
      setError("Insufficient wallet balance for this transfer.");
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const tx = await onSubmitSend({
        mode,
        recipientName: recipientName.trim(),
        recipientNumber: trimmedNumber,
        accountNumber: accountNumber.trim() || undefined,
        amountKes: Math.round(parsedAmount * 100) / 100,
      });
      setReceipt(tx);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Server validation failed."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyRef = async (ref: string) => {
    try {
      await navigator.clipboard.writeText(ref);
    } catch {
      // ignore clipboard errors
    }
    setCopiedRef(true);
    onNotify(`M-Pesa code ${ref} copied`, "mint");
    window.setTimeout(() => setCopiedRef(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:absolute">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="pv-animate-fade absolute inset-0 bg-[#090D16]/78 backdrop-blur-sm"
      />

      {/* Drawer Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Send money"
        className="pv-animate-drawer pv-scroll relative max-h-[90dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[30px] border border-white/10 border-b-0 bg-[#121826] px-5 pb-7 pt-3 shadow-[0_-24px_60px_rgba(0,0,0,0.85)]"
      >
        {/* Drag Handle */}
        <div
          aria-hidden="true"
          className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-white/15"
        />

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-50">
              {receipt ? "Transfer Confirmed" : "Send Money"}
            </h2>
            <p className="text-xs text-slate-400">
              {receipt
                ? "Simulated transfer completed successfully"
                : `Available: ${formatMoney(balanceKes, currency)}`}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close send drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {receipt ? (
          <div className="mt-5 space-y-4">
            <div className="flex flex-col items-center rounded-3xl border border-[#10B981]/25 bg-[#10B981]/[0.07] px-4 py-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#10B981]/20 text-[#10B981] shadow-[0_0_24px_rgba(16,185,129,0.35)]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <p className="mt-3 text-xs font-medium uppercase tracking-widest text-[#10B981]">
                {receipt.channel}
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-slate-50 tabular-nums">
                {formatMoney(receipt.amountKes, "KES", { signed: "out" })}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Sent to <span className="font-semibold">{receipt.title}</span>
              </p>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#090D16]/70 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">M-Pesa Ref Code</span>
                <button
                  type="button"
                  onClick={() => handleCopyRef(receipt.reference)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-2.5 py-1 font-mono font-bold text-[#10B981] transition-colors hover:bg-[#10B981]/15"
                >
                  {receipt.reference}
                  {copiedRef ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Destination</span>
                <span className="font-mono text-slate-200">
                  {receipt.recipientNumber}
                  {receipt.accountNumber ? ` · ${receipt.accountNumber}` : ""}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Transfer Fee</span>
                <span className="font-semibold text-[#10B981]">KES 0.00</span>
              </div>
              <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5">
                <span className="text-slate-400">New Balance</span>
                <span className="font-semibold text-slate-50 tabular-nums">
                  {formatMoney(balanceKes, "KES")}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-2xl bg-[#10B981] px-4 py-3.5 text-sm font-bold text-[#090D16] shadow-[0_12px_28px_-10px_rgba(16,185,129,0.75)] transition-all hover:brightness-110 active:scale-[0.99]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {/* Mode Tabs: M-Pesa / Buy Goods Till / Paybill */}
            <div
              role="tablist"
              aria-label="Transfer method"
              className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#090D16]/85 p-1"
            >
              {(["mpesa", "till", "paybill"] as const).map((tabId) => {
                const TabIcon = MODE_META[tabId].icon;
                const active = mode === tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchMode(tabId)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-semibold transition-all ${
                      active
                        ? "bg-[#10B981] text-[#090D16] shadow-[0_6px_18px_-6px_rgba(16,185,129,0.7)]"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <TabIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{MODE_META[tabId].shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Quick Presets */}
            <div>
              <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Quick Select · {meta.label}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PRESETS[mode].map((preset) => (
                  <button
                    key={preset.number}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-[#10B981]/50 hover:bg-[#10B981]/10 hover:text-[#10B981]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Number Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="pv-recipient-number"
                className="block text-xs font-medium text-slate-300"
              >
                {meta.numberLabel}
              </label>
              <input
                id="pv-recipient-number"
                type="text"
                inputMode="numeric"
                value={recipientNumber}
                onChange={(e) => {
                  setRecipientNumber(e.target.value);
                  setError(null);
                }}
                placeholder={meta.numberPlaceholder}
                className="w-full rounded-2xl border border-white/10 bg-[#090D16]/85 px-4 py-3 font-mono text-sm text-slate-50 placeholder:text-slate-500 outline-none transition-colors focus:border-[#10B981]"
              />
            </div>

            {/* Paybill Account Field */}
            {mode === "paybill" && (
              <div className="space-y-1.5">
                <label
                  htmlFor="pv-account-number"
                  className="block text-xs font-medium text-slate-300"
                >
                  Account Number
                </label>
                <input
                  id="pv-account-number"
                  type="text"
                  value={accountNumber}
                  onChange={(e) => {
                    setAccountNumber(e.target.value);
                    setError(null);
                  }}
                  placeholder="e.g. Meter No. or Invoice ID"
                  className="w-full rounded-2xl border border-white/10 bg-[#090D16]/85 px-4 py-3 font-mono text-sm text-slate-50 placeholder:text-slate-500 outline-none transition-colors focus:border-[#10B981]"
                />
              </div>
            )}

            {/* Optional Name Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="pv-recipient-name"
                className="block text-xs font-medium text-slate-300"
              >
                {meta.nameLabel}
              </label>
              <input
                id="pv-recipient-name"
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder={meta.namePlaceholder}
                className="w-full rounded-2xl border border-white/10 bg-[#090D16]/85 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-500 outline-none transition-colors focus:border-[#10B981]"
              />
            </div>

            {/* Amount Field + Preset Chips */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="pv-amount"
                  className="block text-xs font-medium text-slate-300"
                >
                  Amount (KES)
                </label>
                {hasValidAmount && (
                  <span
                    className={`text-[11px] font-medium tabular-nums ${
                      isInsufficient ? "text-[#F43F5E]" : "text-slate-400"
                    }`}
                  >
                    {isInsufficient
                      ? "Exceeds balance"
                      : `Left: ${formatMoney(remainingKes, "KES")}`}
                  </span>
                )}
              </div>

              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm font-semibold text-slate-400">
                  KES
                </span>
                <input
                  id="pv-amount"
                  type="number"
                  min="1"
                  step="any"
                  inputMode="decimal"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    setError(null);
                  }}
                  placeholder="0.00"
                  className={`w-full rounded-2xl border bg-[#090D16]/85 py-3.5 pl-14 pr-4 font-mono text-lg font-bold text-slate-50 tabular-nums placeholder:text-slate-600 outline-none transition-colors ${
                    isInsufficient
                      ? "border-[#F43F5E] focus:border-[#F43F5E]"
                      : "border-white/10 focus:border-[#10B981]"
                  }`}
                />
              </div>

              <div className="grid grid-cols-4 gap-2">
                {AMOUNT_CHIPS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setAmountInput(String(amt));
                      setError(null);
                    }}
                    className="rounded-xl border border-white/10 bg-white/[0.04] py-1.5 font-mono text-[11px] font-semibold text-slate-300 transition-colors hover:border-[#10B981]/50 hover:bg-[#10B981]/10 hover:text-[#10B981]"
                  >
                    +{amt.toLocaleString("en-KE")}
                  </button>
                ))}
              </div>
            </div>

            {/* Fee Notice */}
            <div className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#090D16]/60 px-3.5 py-2.5 text-xs">
              <span className="text-slate-400">PesaVault instant fee</span>
              <span className="rounded-full bg-[#10B981]/15 px-2 py-0.5 text-[11px] font-semibold text-[#10B981]">
                FREE · KES 0.00
              </span>
            </div>

            {/* Error Alert (Electric Coral) */}
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-2xl border border-[#F43F5E]/40 bg-[#F43F5E]/12 px-3.5 py-2.5 text-xs font-medium text-[#F43F5E]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isInsufficient}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#10B981] px-4 py-3.5 text-sm font-bold text-[#090D16] shadow-[0_14px_30px_-10px_rgba(16,185,129,0.75)] transition-all hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>
                {hasValidAmount && !isInsufficient
                  ? `Send ${formatMoney(parsedAmount, "KES")}`
                  : `Confirm ${meta.shortLabel} Payment`}
              </span>
              <ArrowRight className="h-4 w-4 stroke-[2.5]" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
