
export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#090D16] px-5 py-12 text-slate-100">
      <article className="mx-auto max-w-2xl space-y-6">
        <a href="/login" className="text-sm text-[#10B981] hover:underline">
          ← Back to login
        </a>

        <h1 className="text-3xl font-bold">Privacy Notice</h1>

        <p className="text-sm text-slate-400">
          Last updated: 26 December 2026
        </p>

        <p className="text-slate-300">
          PesaVault is an independent student demonstration project.
          It simulates wallet, savings and payment features. It does not
          process real payments or hold real money.
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Information collected</h2>
          <p className="text-slate-400">
            PesaVault stores account details such as your name and email,
            password hashes, wallet balances, savings vault information,
            transaction records, recipient details and login session
            information.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">How information is used</h2>
          <p className="text-slate-400">
            Information is used to operate demo accounts, display simulated
            transactions, manage savings features, maintain login sessions
            and help prevent repeated or abusive login attempts.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Passwords and security</h2>
          <p className="text-slate-400">
            Account passwords are hashed before storage. However, this is
            a demonstration project and should not be treated as a
            production financial service.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Your responsibility</h2>
          <p className="text-slate-400">
            Use fictional information only. Do not enter real banking
            credentials, payment details, PINs or sensitive personal
            information. Avoid reusing passwords from other accounts.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Third-party services</h2>
          <p className="text-slate-400">
            PesaVault uses database infrastructure to store application
            information. Data handling may therefore involve the
            infrastructure providers used to operate the application.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Independent project</h2>
          <p className="text-slate-400">
            PesaVault is not affiliated with, endorsed by or sponsored
            by Safaricom or Visa. References to their services are
            illustrative only.
          </p>
        </section>

        <p className="border-t border-white/10 pt-5 text-xs text-slate-500">
          PesaVault — Student Fintech Demo
        </p>
      </article>
    </main>
  );
}
