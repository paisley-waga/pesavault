import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-[#090D16] px-4 py-12 text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121826] p-6 text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#F43F5E]">
          404
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
          Route not found
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          This PesaVault demo page does not exist or was moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="whitespace-nowrap rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-semibold text-[#090D16] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
          >
            Back to wallet
          </Link>
          <Link
            href="/privacy"
            className="whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
          >
            Privacy Notice
          </Link>
        </div>
      </div>
    </main>
  );
}
