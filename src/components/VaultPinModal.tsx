"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Delete, Lock, ShieldCheck, X } from "lucide-react";

interface VaultPinModalProps {
  isOpen: boolean;
  actionTitle: string;
  actionSubtitle?: string;
  onSuccess: () => void;
  onClose: () => void;
}

const DEMO_PIN = "2540";

export function VaultPinModal({
  isOpen,
  actionTitle,
  actionSubtitle = "Enter your 4-digit PesaVault PIN to authorize",
  onSuccess,
  onClose,
}: VaultPinModalProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setPin("");
      setError(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (pin.length === 4) {
      if (pin === DEMO_PIN) {
        const timer = window.setTimeout(() => {
          setPin("");
          setError(false);
          onSuccess();
        }, 140);
        return () => window.clearTimeout(timer);
      } else {
        setError(true);
        const timer = window.setTimeout(() => {
          setPin("");
          setError(false);
        }, 550);
        return () => window.clearTimeout(timer);
      }
    }
  }, [pin, onSuccess]);

  if (!isOpen) return null;

  const pushDigit = (digit: string) => {
    if (pin.length < 4) {
      setError(false);
      setPin((prev) => prev + digit);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:absolute">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="pv-animate-fade absolute inset-0 bg-[#090D16]/85 backdrop-blur-md"
      />

      <form
        onSubmit={handleFormSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Vault PIN verification"
        className="relative z-10 w-full max-w-[340px] rounded-[28px] border border-white/12 bg-[#121826] p-5 text-slate-50 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]">
            <Lock className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cancel PIN verification"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="mt-3 text-base font-bold tracking-tight text-slate-50">
          {actionTitle}
        </h3>
        <p className="mt-0.5 text-xs text-slate-400">{actionSubtitle}</p>

        {/* PIN Dots */}
        <div className="my-5 flex items-center justify-center gap-3.5">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <span
                key={idx}
                className={`h-3.5 w-3.5 rounded-full border transition-all ${
                  error
                    ? "border-[#F43F5E] bg-[#F43F5E] scale-110"
                    : filled
                      ? "border-[#10B981] bg-[#10B981] scale-110 shadow-[0_0_12px_rgba(16,185,129,0.7)]"
                      : "border-white/25 bg-transparent"
                }`}
              />
            );
          })}
        </div>

        <p className="mb-4 text-center text-[11px] font-medium">
          {error ? (
            <span className="text-[#F43F5E]">
              Incorrect PIN — try Demo PIN: 2540
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-2.5 py-0.5 text-[#10B981]">
              <ShieldCheck className="h-3 w-3" />
              Demo PIN: 2540
            </span>
          )}
        </p>

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => pushDigit(digit)}
              className="rounded-2xl border border-white/[0.06] bg-[#090D16]/85 py-3 text-base font-bold text-slate-100 transition-colors hover:border-[#10B981]/40 hover:bg-white/[0.06] active:scale-95"
            >
              {digit}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => pushDigit("0")}
            className="rounded-2xl border border-white/[0.06] bg-[#090D16]/85 py-3 text-base font-bold text-slate-100 transition-colors hover:border-[#10B981]/40 hover:bg-white/[0.06] active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setPin((prev) => prev.slice(0, -1))}
            aria-label="Delete digit"
            className="flex items-center justify-center rounded-2xl border border-white/[0.06] bg-[#090D16]/85 py-3 text-slate-300 transition-colors hover:text-[#F43F5E] active:scale-95"
          >
            <Delete className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
