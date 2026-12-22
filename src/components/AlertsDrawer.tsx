"use client";

import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import type { AlertItem } from "@/lib/types";

interface AlertsDrawerProps {
  isOpen: boolean;
  alerts: AlertItem[];
  onClose: () => void;
}

export function AlertsDrawer({ isOpen, alerts, onClose }: AlertsDrawerProps) {
  if (!isOpen) return null;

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
        aria-label="Notifications"
        className="pv-animate-drawer relative w-full max-w-[430px] rounded-t-[30px] border border-white/10 border-b-0 bg-[#121826] px-5 pb-7 pt-3 shadow-[0_-24px_60px_rgba(0,0,0,0.85)]"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15"
        />

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-50">Alerts</h2>
            <p className="text-xs text-slate-400">
              High-priority card &amp; M-Pesa updates
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close alerts"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {alerts.map((item) => {
            const isHigh = item.priority === "high";
            return (
              <div
                key={item.id}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 ${
                  isHigh
                    ? "border-[#F43F5E]/35 bg-[#F43F5E]/[0.08]"
                    : "border-white/[0.08] bg-[#090D16]/65"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    isHigh
                      ? "bg-[#F43F5E]/20 text-[#F43F5E]"
                      : "bg-[#10B981]/15 text-[#10B981]"
                  }`}
                >
                  {isHigh ? (
                    <AlertTriangle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`text-xs font-semibold ${
                        isHigh ? "text-[#F43F5E]" : "text-slate-100"
                      }`}
                    >
                      {item.title}
                    </p>
                    {isHigh && (
                      <span className="shrink-0 rounded-full bg-[#F43F5E]/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#F43F5E]">
                        High
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-300">
                    {item.message}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">{item.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
