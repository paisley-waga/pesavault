"use client";

import { useState } from "react";
import { Check, Copy, PlusCircle, QrCode, X } from "lucide-react";

interface ReceiveSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSimulateDeposit: (amountKes: number) => void;
  onNotify: (message: string, tone?: "mint" | "coral") => void;
}

export function ReceiveSheet({
  isOpen,
  onClose,
  onSimulateDeposit,
  onNotify,
}: ReceiveSheetProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const details = [
    { key: "phone", label: "M-Pesa Phone", value: "0712 489 201" },
    { key: "paybill", label: "PesaVault Paybill", value: "522522" },
    { key: "account", label: "Account Number", value: "PV-849201" },
  ];

  const handleCopy = async (key: string, label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value.replace(/\s+/g, ""));
    } catch {
      // ignore clipboard errors
    }
    setCopiedKey(key);
    onNotify(`${label} copied`, "mint");
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:absolute">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="pv-animate-fade absolute inset-0 bg-[#090D16]/75 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Receive money"
        className="pv-animate-drawer relative w-full max-w-[430px] rounded-t-[30px] border border-white/10 border-b-0 bg-[#121826] px-5 pb-7 pt-3 shadow-[0_-24px_60px_rgba(0,0,0,0.85)]"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15"
        />

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-50">
              Receive Money
            </h2>
            <p className="text-xs text-slate-400">
              Share your M-Pesa or PesaVault Paybill details
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receive drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-[#10B981]/25 bg-[#10B981]/[0.07] p-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#10B981] text-[#090D16]">
            <QrCode className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-100">
              Instant Nairobi Settlement
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Inflows from M-Pesa, banks, and international transfers credit
              instantly in KES.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {details.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#090D16]/70 px-4 py-3"
            >
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  {item.label}
                </p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100">
                  {item.value}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(item.key, item.label, item.value)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition-colors hover:border-[#10B981]/50 hover:text-[#10B981]"
              >
                {copiedKey === item.key ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#10B981]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            onSimulateDeposit(10000);
            onClose();
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#10B981] px-4 py-3.5 text-sm font-bold text-[#090D16] shadow-[0_12px_28px_-10px_rgba(16,185,129,0.75)] transition-all hover:brightness-110 active:scale-[0.99]"
        >
          <PlusCircle className="h-4 w-4" />
          Simulate +KES 10,000 Top-Up
        </button>
      </div>
    </div>
  );
}
