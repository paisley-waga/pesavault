"use client";
import { useEffect, useState } from "react";

interface Data {
  months: { month: string; inCents: number; outCents: number }[];
  spending: { label: string; cents: number }[];
  vaults: { id: string; name: string; cents: number; targetCents: number }[];
}

const kes = (cents: number) => "KES " + (cents / 100).toLocaleString("en-KE", { maximumFractionDigits: 2 });

function Bar({ label, cents, max, color }: { label: string; cents: number; max: number; color: string }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-3 text-xs">
        <span className="text-slate-300">{label}</span>
        <span className="font-semibold tabular-nums text-slate-100">{kes(cents)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${max > 0 ? Math.min(100, (cents / max) * 100) : 0}%` }} />
      </div>
    </div>
  );
}

const card = "space-y-3 rounded-3xl border border-white/10 bg-[#121826] p-5";

export default function InsightsPage() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/insights", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) window.location.href = "/login";
        else if (!res.ok) setError("Insights are available in local database mode only.");
        else setData(await res.json());
      })
      .catch(() => setError("Network error, please refresh."));
  }, []);

  const maxMonth = Math.max(0, ...(data?.months.flatMap((m) => [m.inCents, m.outCents]) ?? []));
  const totalOut = data?.spending.reduce((sum, s) => sum + s.cents, 0) ?? 0;

  return (
    <main className="min-h-screen bg-[#090D16] p-4 text-slate-100">
      <div className="mx-auto max-w-xl space-y-4">
        <a href="/" className="text-sm text-[#10B981]">← Back to wallet</a>
        <h1 className="text-2xl font-bold">Insights</h1>
        <p className="text-xs text-slate-400">Demo data. All payments are simulated.</p>
        {error && <p role="alert" className="text-sm text-[#F43F5E]">{error}</p>}
        {!data && !error && <p className="text-sm text-slate-400">Loading…</p>}
        {data && (
          <>
            <section className={card}>
              <h2 className="font-semibold">Money in and out by month</h2>
              {data.months.length === 0 && <p className="text-sm text-slate-400">No payments yet.</p>}
              {data.months.map((m) => (
                <div key={m.month} className="space-y-2">
                  <Bar label={`${m.month} in`} cents={m.inCents} max={maxMonth} color="bg-[#10B981]" />
                  <Bar label={`${m.month} out`} cents={m.outCents} max={maxMonth} color="bg-[#F43F5E]" />
                </div>
              ))}
            </section>
            <section className={card}>
              <h2 className="font-semibold">Spending by type</h2>
              {data.spending.length === 0 && <p className="text-sm text-slate-400">Nothing spent yet.</p>}
              {data.spending.map((s) => (
                <Bar key={s.label} label={`${s.label} (${Math.round((s.cents / totalOut) * 100)}%)`} cents={s.cents} max={totalOut} color="bg-[#F43F5E]" />
              ))}
            </section>
            <section className={card}>
              <h2 className="font-semibold">Savings progress</h2>
              {data.vaults.length === 0 && <p className="text-sm text-slate-400">No vaults yet.</p>}
              {data.vaults.map((v) => (
                <Bar key={v.id} label={v.targetCents > 0 ? `${v.name} (target ${kes(v.targetCents)})` : v.name} cents={v.cents} max={v.targetCents} color="bg-[#10B981]" />
              ))}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
