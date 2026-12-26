"use client";
import { useState } from "react";

const input = "w-full rounded-xl border border-white/10 bg-[#090D16] px-3 py-2.5 text-sm text-slate-100 focus:border-[#10B981] focus:outline-none";

export default function LoginPage() {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    const post = (url: string) =>
      fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body });

    try {
      let res = isNew ? await post("/api/auth/register") : null;
      if (!res || res.ok) res = await post("/api/auth/login");
      if (res.ok) {
        window.location.href = "/";
        return;
      }
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "Something went wrong");
    } catch {
      setError("Network error, please try again");
    }
    setBusy(false);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#090D16] p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl border border-white/10 bg-[#121826] p-6">
        <h1 className="text-xl font-bold text-slate-50">
          Pesa<span className="text-[#10B981]">Vault</span>
        </h1>
        <p className="text-sm text-slate-400">{isNew ? "Create a demo account" : "Log in to your vault"}</p>
        {isNew && (
          <label className="block space-y-1 text-xs text-slate-300">
            Name
            <input name="name" required maxLength={60} autoComplete="name" className={input} />
          </label>
        )}
        <label className="block space-y-1 text-xs text-slate-300">
          Email
          <input name="email" type="email" required autoComplete="email" className={input} />
        </label>
        <label className="block space-y-1 text-xs text-slate-300">
          Password
          <input name="password" type="password" required minLength={isNew ? 10 : 1} maxLength={128} autoComplete={isNew ? "new-password" : "current-password"} className={input} />
        </label>
        {error && <p role="alert" className="text-sm text-[#F43F5E]">{error}</p>}
        <button type="submit" disabled={busy} className="w-full rounded-xl bg-[#10B981] py-2.5 text-sm font-semibold text-[#090D16] disabled:opacity-60">
          {busy ? "Please wait…" : isNew ? "Create account" : "Log in"}
        </button>
                <button
          type="button"
          onClick={() => {
            setIsNew(!isNew);
            setError("");
          }}
          className="w-full text-xs text-slate-400 hover:text-[#10B981]"
        >
          {isNew ? "I already have an account" : "Create a new account"}
        </button>
                        
        
                  <a
          href="/privacy"
          className="block text-center text-xs text-slate-500 hover:text-[#10B981]"
        >
          Privacy Notice
        </a>
      </form>
    </main>
  );
}
