import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions: PesaVault Demo",
  description:
    "Demo terms for PesaVault, an independent simulated wallet and savings interface. Not affiliated with Safaricom or Visa.",
};

export default function TermsPage() {
  return (
    <main className="min-h-svh bg-[#090D16] px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-[#121826] p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
          Demo Terms
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Terms &amp; Conditions
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          PesaVault is an independent educational and UI demonstration for simulated wallet balances,
          savings vaults, and fee schedules. It does not process real money, issue regulated credit,
          or operate as a Central Bank of Kenya licensed bank or payment service provider.
        </p>

        <section className="mt-6 space-y-2 text-sm text-slate-300">
          <h2 className="text-base font-semibold text-white">Simulated Figures &amp; Non-Affiliation</h2>
          <p>
            Balances, limits, and tier figures shown in the app are illustrative only. PesaVault is
            not affiliated with, endorsed by, or sponsored by Safaricom, M-Pesa, or Visa.
          </p>
        </section>

        <section className="mt-6 space-y-2 text-sm text-slate-300">
          <h2 className="text-base font-semibold text-white">Acceptable Demo Use</h2>
          <p>
            Do not enter real banking credentials, production PINs, or sensitive personal government
            identifiers into demo accounts.
          </p>
        </section>

        <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-white/10 pt-5 text-sm">
          <Link href="/" className="font-medium text-[#10B981] hover:underline">
            Return to wallet
          </Link>
          <Link href="/privacy" className="text-slate-300 hover:text-white hover:underline">
            Privacy Notice
          </Link>
        </div>
      </div>
    </main>
  );
}
