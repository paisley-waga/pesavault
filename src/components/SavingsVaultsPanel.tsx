"use client";
import { useState } from "react";
import { Lock, PiggyBank, Plus, Unlock, X } from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { Currency } from "@/lib/types";
export interface SavingsVault { id: string; name: string; targetKes: number; savedKes: number; apyPercent: number; lockLabel: string; accent: "mint" | "coral"; }
export const INITIAL_SAVINGS_VAULTS: SavingsVault[] = [
  { id: "vault-emergency", name: "Nairobi Emergency Reserve", targetKes: 100_000, savedKes: 42_500, apyPercent: 12.2, lockLabel: "90-Day MMF Lock", accent: "mint" },
  { id: "vault-tech", name: "AI & Data Science Rig", targetKes: 85_000, savedKes: 28_000, apyPercent: 12.6, lockLabel: "6-Month Fixed Vault", accent: "coral" },
];
interface Props { currency: Currency; balanceKes: number; vaults: SavingsVault[]; onDepositVault: (id: string, amt: number) => boolean | Promise<boolean>; onUnlockVault: (id: string) => void; onCreateVault: (name: string, target: number, term: string) => void; }
export function SavingsVaultsPanel({ currency, balanceKes, vaults, onDepositVault, onUnlockVault, onCreateVault }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [amountInput, setAmountInput] = useState("2500");
  const [err, setErr] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTarget, setNewTarget] = useState("50000");
  const [newTerm, setNewTerm] = useState("90-Day MMF Lock");
  const totalSaved = vaults.reduce((s, v) => s + v.savedKes, 0);
  const annualYield = vaults.reduce((s, v) => s + v.savedKes * (v.apyPercent / 100), 0);
  const submitDeposit = async (e: React.FormEvent) => { e.preventDefault(); if (!activeId) return; const val = Number(amountInput); if (!Number.isFinite(val) || val < 100) { setErr("Minimum lock is KES 100."); return; } if (val > balanceKes) { setErr("Insufficient main wallet balance."); return; } if (await onDepositVault(activeId, Math.round(val * 100) / 100)) { setActiveId(null); setErr(null); } };
  const submitGoal = (e: React.FormEvent) => { e.preventDefault(); const n = newName.trim(); if (!n) return; const t = Number(newTarget); onCreateVault(n, Number.isFinite(t) && t >= 1000 ? Math.round(t) : 25_000, newTerm); setNewName(""); setNewTarget("50000"); setCreateOpen(false); };
  return (
    <section aria-label="Kenyan Lock Savings Vaults" className="rounded-[24px] border border-white/[0.08] bg-[#121826]/85 p-4 backdrop-blur-xl">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <PiggyBank className="h-4 w-4 text-[#10B981]" />
            <h2 className="text-sm font-semibold tracking-tight text-slate-100">MMF Lock Savings</h2>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2 py-0.5 text-[11px] font-semibold text-[#10B981]">~12.4% p.a.</span>
          </div>
          <p className="mt-1 text-xs text-slate-300">
            Locked: <span className="font-semibold text-slate-200 tabular-nums">{formatMoney(totalSaved, currency)}</span> · Est. Yield: <span className="font-semibold text-[#10B981] tabular-nums">+{formatMoney(annualYield, currency)}/yr</span>
          </p>
        </div>
        <button type="button" onClick={() => setCreateOpen((prev) => !prev)} className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-[#10B981]/40 hover:text-[#10B981]">
          <Plus className="h-3 w-3" /> New Goal
        </button>
      </div>

      {createOpen && (
        <form onSubmit={submitGoal} className="mt-3 space-y-2.5 rounded-2xl border border-white/10 bg-[#090D16]/85 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">Create Savings Vault</span>
            <button type="button" onClick={() => setCreateOpen(false)} className="text-slate-400 hover:text-slate-200"><X className="h-3.5 w-3.5" /></button>
          </div>
          <input type="text" required maxLength={32} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Goal name (e.g., KCA Tuition)" className="w-full rounded-xl border border-white/10 bg-[#121826] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#10B981] focus:outline-none" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={1000} step={500} value={newTarget} onChange={(e) => setNewTarget(e.target.value)} placeholder="Target (KES)" className="w-full rounded-xl border border-white/10 bg-[#121826] px-3 py-2 text-xs text-slate-100 focus:border-[#10B981] focus:outline-none" />
            <select value={newTerm} onChange={(e) => setNewTerm(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#121826] px-2.5 py-2 text-xs text-slate-200 focus:border-[#10B981] focus:outline-none">
              <option value="90-Day MMF Lock">90-Day MMF (12.2%)</option>
              <option value="6-Month Fixed Vault">6-Month Lock (12.6%)</option>
              <option value="12-Month Treasury Plus">12-Month Lock (13.4%)</option>
            </select>
          </div>
          <button type="submit" className="w-full rounded-xl bg-[#10B981] py-2 text-xs font-semibold text-[#06110D]">Create Locked Vault</button>
        </form>
      )}

      <div className="mt-3.5 space-y-2.5">
        {vaults.map((v) => {
          const pct = v.targetKes > 0 ? Math.min(100, Math.round((v.savedKes / v.targetKes) * 100)) : 0;
          const yr = v.savedKes * (v.apyPercent / 100);
          return (
            <div key={v.id} className="rounded-2xl border border-white/[0.06] bg-[#090D16]/75 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Lock className="h-3 w-3 text-slate-400" />
                    <p className="text-xs font-semibold text-slate-100">{v.name}</p>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">{v.lockLabel} · <span className="font-medium text-[#10B981]">{v.apyPercent}% APY</span></p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => { setActiveId(v.id); setAmountInput("2500"); setErr(null); }} className="shrink-0 whitespace-nowrap rounded-xl border border-[#10B981]/35 bg-[#10B981]/15 px-2.5 py-1 text-[11px] font-semibold text-[#10B981] hover:bg-[#10B981] hover:text-[#06110D]">+ Lock KES</button>
                  {v.savedKes > 0 && (
                    <button type="button" onClick={() => onUnlockVault(v.id)} title="PIN required to unlock" className="rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 hover:border-[#F43F5E]/40 hover:text-[#F43F5E]"><Unlock className="h-3 w-3" /></button>
                  )}
                </div>
              </div>

              <div className="mt-2.5">
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="font-semibold text-slate-200">{formatMoney(v.savedKes, currency)}</span>
                  <span className="text-slate-400">of {formatMoney(v.targetKes, currency)} ({pct}%)</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                  <div className={`h-full rounded-full transition-all duration-500 ${v.accent === "mint" ? "bg-[#10B981]" : "bg-[#F43F5E]"}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                  <span className="text-slate-400">Projected 12-mo interest:</span>
                  <span className="font-semibold text-[#10B981] tabular-nums">+{formatMoney(yr, currency)}</span>
                </div>
              </div>

              {activeId === v.id && (
                <form onSubmit={submitDeposit} className="mt-3 space-y-2 rounded-xl border border-[#10B981]/30 bg-[#121826]/95 p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-slate-300">Lock funds from Main Wallet</span>
                    <button type="button" onClick={() => setActiveId(null)} className="text-slate-400 hover:text-slate-200"><X className="h-3 w-3" /></button>
                  </div>
                  <div className="flex gap-1.5">
                    {[1000, 2500, 5000].map((preset) => (
                      <button key={preset} type="button" onClick={() => { setAmountInput(String(preset)); setErr(null); }} className="flex-1 rounded-lg border border-white/10 bg-[#090D16] py-1 text-[11px] font-medium text-slate-300 hover:border-[#10B981]/40 hover:text-[#10B981]">+{preset.toLocaleString()}</button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input type="number" min={100} step={50} value={amountInput} onChange={(e) => { setAmountInput(e.target.value); setErr(null); }} className="w-full rounded-lg border border-white/10 bg-[#090D16] px-2.5 py-1.5 text-xs font-semibold text-slate-100 focus:border-[#10B981] focus:outline-none" />
                    <button type="submit" className="shrink-0 rounded-lg bg-[#10B981] px-3.5 py-1.5 text-xs font-semibold text-[#06110D]">Lock</button>
                  </div>
                  {err && <p className="text-[11px] text-[#F43F5E]">{err}</p>}
                </form>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
